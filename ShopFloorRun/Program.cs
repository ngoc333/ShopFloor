using ShopFloorRun.Models;
using ShopFloorRun.Services;
using ShopFloorRun.Web;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<RunOptions>(builder.Configuration.GetSection(RunOptions.SectionName));
builder.Services.AddSingleton<ChromeProcessManager>();
builder.Services.AddSingleton<MachineInfoService>();
builder.Services.AddHostedService<StartupHostedService>();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var options = builder.Configuration.GetSection(RunOptions.SectionName).Get<RunOptions>() ?? new RunOptions();
builder.WebHost.UseUrls($"http://127.0.0.1:{options.Port}");

var app = builder.Build();

app.UseCors();

app.MapKioskApi();

app.Run();
