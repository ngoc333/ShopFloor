using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using Microsoft.Extensions.Options;
using ShopFloorRun.Models;

namespace ShopFloorRun.Services;

public sealed class MachineInfoService
{
    private readonly RunOptions _options;

    public MachineInfoService(IOptions<RunOptions> options)
    {
        _options = options.Value;
    }

    public string MachineName => Environment.MachineName;

    public string DeviceId => string.IsNullOrWhiteSpace(_options.DeviceId) ? MachineName : _options.DeviceId.Trim();

    public string? LocalIpAddress => ResolveLocalIpAddress();

    private static string? ResolveLocalIpAddress()
    {
        foreach (var networkInterface in NetworkInterface.GetAllNetworkInterfaces())
        {
            if (networkInterface.OperationalStatus != OperationalStatus.Up || networkInterface.NetworkInterfaceType == NetworkInterfaceType.Loopback)
            {
                continue;
            }

            var ipProperties = networkInterface.GetIPProperties();
            foreach (var address in ipProperties.UnicastAddresses)
            {
                if (address.Address.AddressFamily == AddressFamily.InterNetwork && !IPAddress.IsLoopback(address.Address))
                {
                    return address.Address.ToString();
                }
            }
        }

        return null;
    }
}
