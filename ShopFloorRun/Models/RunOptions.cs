namespace ShopFloorRun.Models;

public sealed class RunOptions
{
    public const string SectionName = "Run";

    public string? DeviceId { get; set; }
    public string ChromePath { get; set; } = @"C:\Program Files\Google\Chrome\Application\chrome.exe";
    public string AppUrl { get; set; } = "http://localhost:5173/digital-twin";
    public int Port { get; set; } = 4567;
    public string AuthToken { get; set; } = "shopfloor-local-secret";
    public BrowserMode StartupMode { get; set; } = BrowserMode.Kiosk;
    public string KioskUserDataDir { get; set; } = @"C:\ShopFloor\chrome-kiosk-profile";
    public string WebUserDataDir { get; set; } = @"C:\ShopFloor\chrome-web-profile";
    public int KillDelayMs { get; set; } = 300;
    public int LaunchDelayMs { get; set; } = 500;
}
