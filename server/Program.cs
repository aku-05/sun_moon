var builder = WebApplication.CreateBuilder(args);

// Render gives the port in an environment variable
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();

var app = builder.Build();

app.MapControllers();

app.Run();
