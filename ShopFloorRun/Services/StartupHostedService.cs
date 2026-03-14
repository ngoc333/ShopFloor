namespace ShopFloorRun.Services;

public sealed class StartupHostedService : IHostedService
{
    private readonly ChromeProcessManager _chromeProcessManager;
    private readonly ILogger<StartupHostedService> _logger;

    public StartupHostedService(ChromeProcessManager chromeProcessManager, ILogger<StartupHostedService> logger)
    {
        _chromeProcessManager = chromeProcessManager;
        _logger = logger;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        _logger.LogInformation("ShopFloorRun startup initialization started.");
        await _chromeProcessManager.EnsureStartupAsync(cancellationToken);
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        _logger.LogInformation("ShopFloorRun stopping.");
        return Task.CompletedTask;
    }
}
