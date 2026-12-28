namespace SunMoon.Api.Models
{
    public class MoonDay
    {
        public DateOnly Date { get; set; }
        public string Phase { get; set; } = string.Empty;
        public double Angle { get; set; }
        public int Illumination { get; set; }
    }
}
