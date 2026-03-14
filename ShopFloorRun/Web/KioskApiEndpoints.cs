using Microsoft.Extensions.Options;
using ShopFloorRun.Models;
using ShopFloorRun.Services;

namespace ShopFloorRun.Web;

public static class KioskApiEndpoints
{
    public static void MapKioskApi(this WebApplication app)
    {
        app.MapGet("/health", (ChromeProcessManager chromeProcessManager, MachineInfoService machineInfoService) => Results.Ok(new
        {
            status = "ok",
            mode = chromeProcessManager.CurrentMode.ToString().ToLowerInvariant(),
            browserRunning = chromeProcessManager.BrowserRunning,
            chromePid = chromeProcessManager.CurrentProcessId,
            deviceId = machineInfoService.DeviceId,
            machineName = machineInfoService.MachineName,
            ip = machineInfoService.LocalIpAddress,
        }));

        app.MapPost("/close-browser", async (HttpContext context, ChromeProcessManager chromeProcessManager, IOptions<RunOptions> options, ILoggerFactory loggerFactory, CancellationToken cancellationToken) =>
        {
            var logger = loggerFactory.CreateLogger("CloseBrowserEndpoint");
            if (!IsAuthorized(context, options.Value.AuthToken))
            {
                logger.LogWarning("Unauthorized close-browser request.");
                return Results.Unauthorized();
            }

            await chromeProcessManager.CloseBrowserAsync(cancellationToken);
            return Results.Ok(new { success = true, mode = chromeProcessManager.CurrentMode.ToString().ToLowerInvariant() });
        });

        app.MapPost("/toggle-browser-mode", async (HttpContext context, ChromeProcessManager chromeProcessManager, IOptions<RunOptions> options, ILoggerFactory loggerFactory, CancellationToken cancellationToken) =>
        {
            var logger = loggerFactory.CreateLogger("ToggleBrowserModeEndpoint");
            if (!IsAuthorized(context, options.Value.AuthToken))
            {
                logger.LogWarning("Unauthorized toggle-browser-mode request.");
                return Results.Unauthorized();
            }

            var mode = await chromeProcessManager.ToggleBrowserModeAsync(cancellationToken);
            return Results.Ok(new { success = true, mode = mode.ToString().ToLowerInvariant() });
        });

        app.MapPost("/restart-kiosk", async (HttpContext context, ChromeProcessManager chromeProcessManager, IOptions<RunOptions> options, ILoggerFactory loggerFactory, CancellationToken cancellationToken) =>
        {
            var logger = loggerFactory.CreateLogger("RestartKioskEndpoint");
            if (!IsAuthorized(context, options.Value.AuthToken))
            {
                logger.LogWarning("Unauthorized restart-kiosk request.");
                return Results.Unauthorized();
            }

            var mode = await chromeProcessManager.RestartKioskAsync(cancellationToken);
            return Results.Ok(new { success = true, mode = mode.ToString().ToLowerInvariant() });
        });
    }

    private static bool IsAuthorized(HttpContext context, string expectedToken)
    {
        if (!context.Connection.RemoteIpAddress?.ToString().Contains("127.0.0.1") ?? true)
        {
            return false;
        }

        var authHeader = context.Request.Headers.Authorization.ToString();
        return authHeader == $"Bearer {expectedToken}";
    }
}
