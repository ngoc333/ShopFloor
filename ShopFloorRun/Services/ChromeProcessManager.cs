using System.Diagnostics;
using Microsoft.Extensions.Options;
using ShopFloorRun.Models;

namespace ShopFloorRun.Services;

public sealed class ChromeProcessManager
{
    private readonly ILogger<ChromeProcessManager> _logger;
    private readonly RunOptions _options;
    private readonly SemaphoreSlim _gate = new(1, 1);
    private Process? _currentProcess;
    private BrowserMode _currentMode = BrowserMode.Stopped;

    public ChromeProcessManager(ILogger<ChromeProcessManager> logger, IOptions<RunOptions> options)
    {
        _logger = logger;
        _options = options.Value;
    }

    public BrowserMode CurrentMode => _currentMode;

    public int? CurrentProcessId => _currentProcess is { HasExited: false } process ? process.Id : null;

    public bool BrowserRunning => _currentProcess is { HasExited: false };

    public async Task EnsureStartupAsync(CancellationToken cancellationToken)
    {
        if (_options.StartupMode == BrowserMode.Stopped)
        {
            _logger.LogInformation("Startup mode is stopped. Browser will not be launched.");
            return;
        }

        await LaunchAsync(_options.StartupMode, cancellationToken);
    }

    public async Task CloseBrowserAsync(CancellationToken cancellationToken)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            await CloseCurrentProcessAsync(cancellationToken);
            _currentMode = BrowserMode.Stopped;
            _logger.LogInformation("Browser closed. Current mode set to stopped.");
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<BrowserMode> ToggleBrowserModeAsync(CancellationToken cancellationToken)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            var nextMode = _currentMode == BrowserMode.Kiosk ? BrowserMode.Web : BrowserMode.Kiosk;
            await CloseCurrentProcessAsync(cancellationToken);
            await Task.Delay(_options.LaunchDelayMs, cancellationToken);
            await LaunchCoreAsync(nextMode, cancellationToken);
            return _currentMode;
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task<BrowserMode> RestartKioskAsync(CancellationToken cancellationToken)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            await CloseCurrentProcessAsync(cancellationToken);
            await Task.Delay(_options.LaunchDelayMs, cancellationToken);
            await LaunchCoreAsync(BrowserMode.Kiosk, cancellationToken);
            return _currentMode;
        }
        finally
        {
            _gate.Release();
        }
    }

    public async Task LaunchAsync(BrowserMode mode, CancellationToken cancellationToken)
    {
        await _gate.WaitAsync(cancellationToken);
        try
        {
            await LaunchCoreAsync(mode, cancellationToken);
        }
        finally
        {
            _gate.Release();
        }
    }

    private async Task LaunchCoreAsync(BrowserMode mode, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(mode == BrowserMode.Kiosk ? _options.KioskUserDataDir : _options.WebUserDataDir);

        var startInfo = new ProcessStartInfo
        {
            FileName = _options.ChromePath,
            Arguments = BuildArguments(mode),
            UseShellExecute = true,
        };

        var process = Process.Start(startInfo);
        if (process is null)
        {
            throw new InvalidOperationException("Failed to start Chrome process.");
        }

        _currentProcess = process;
        _currentMode = mode;

        _logger.LogInformation("Chrome launched in {Mode} mode with PID {ProcessId}.", mode, process.Id);
        await Task.CompletedTask;
    }

    private string BuildArguments(BrowserMode mode)
    {
        var userDataDir = mode == BrowserMode.Kiosk ? _options.KioskUserDataDir : _options.WebUserDataDir;
        var browserArgs = mode == BrowserMode.Kiosk
            ? "--kiosk --disable-infobars --no-first-run --disable-session-crashed-bubble --autoplay-policy=no-user-gesture-required"
            : string.Empty;

        return string.Join(' ', new[]
        {
            browserArgs,
            $"--user-data-dir=\"{userDataDir}\"",
            _options.AppUrl,
        }.Where(value => !string.IsNullOrWhiteSpace(value)));
    }

    private async Task CloseCurrentProcessAsync(CancellationToken cancellationToken)
    {
        if (_currentProcess is null)
        {
            return;
        }

        try
        {
            if (!_currentProcess.HasExited)
            {
                _logger.LogInformation("Closing Chrome process {ProcessId}.", _currentProcess.Id);
                _currentProcess.Kill(true);
                await Task.Delay(_options.KillDelayMs, cancellationToken);
            }
        }
        catch (InvalidOperationException)
        {
        }
        finally
        {
            _currentProcess.Dispose();
            _currentProcess = null;
        }
    }
}
