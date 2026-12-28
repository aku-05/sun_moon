namespace SunMoon.Api.Models
{
    public class SkyInfo
    {
        public DateOnly Date { get; set; }
        public string TimeZone { get; set; } = string.Empty;
        public SunInfo Sun { get; set; } = new();
        public MoonInfo Moon { get; set; } = new();
    }
}
