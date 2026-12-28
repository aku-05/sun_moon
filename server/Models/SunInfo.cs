namespace SunMoon.Api.Models
{
    public class SunInfo
    {
        public DateTimeOffset? Sunrise { get; set; }
        public DateTimeOffset? Sunset { get; set; }
        public DateTimeOffset SolarNoon { get; set; }
        public int DayLengthMinutes { get; set; }
        public string Status { get; set; } = "normal";
    }
}
