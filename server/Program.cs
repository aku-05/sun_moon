using SunMoon.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Render gives the port in an environment variable
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();
builder.Services.AddSingleton<SunCalculator>();
builder.Services.AddSingleton<MoonCalculator>();

var clientUrls = builder.Configuration.GetSection("ClientUrls").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(clientUrls).AllowAnyHeader().WithMethods("GET");
    });
});

var app = builder.Build();

app.UseCors();

app.MapControllers();

app.Run();
