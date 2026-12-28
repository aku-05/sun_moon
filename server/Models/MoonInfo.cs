namespace SunMoon.Api.Models
{
    public class MoonInfo
    {
        public string Phase { get; set; } = string.Empty;
        public double Angle { get; set; }
        public int Illumination { get; set; }
        public DateTimeOffset NextNewMoon { get; set; }
        public DateTimeOffset NextFullMoon { get; set; }
    }
}
