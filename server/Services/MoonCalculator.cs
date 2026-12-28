using SunMoon.Api.Models;

namespace SunMoon.Api.Services
{
    public class MoonCalculator
    {
        private const double DegreesPerDay = 12.190749;

        public MoonInfo GetMoonInfo(DateOnly date, TimeZoneInfo timeZone)
        {
            var noon = SunCalculator.LocalNoon(date, timeZone);
            double angle = GetAngle(noon);

            return new MoonInfo
            {
                Phase = GetPhaseName(angle),
                Angle = Math.Round(angle, 1),
                Illumination = GetIllumination(angle),
                NextNewMoon = TimeZoneInfo.ConvertTime(FindNext(noon, 0), timeZone),
                NextFullMoon = TimeZoneInfo.ConvertTime(FindNext(noon, 180), timeZone)
            };
        }

        public List<MoonDay> GetMonth(int year, int month, TimeZoneInfo timeZone)
        {
            var days = new List<MoonDay>();

            for (int day = 1; day <= DateTime.DaysInMonth(year, month); day++)
            {
                var date = new DateOnly(year, month, day);
                double angle = GetAngle(SunCalculator.LocalNoon(date, timeZone));

                days.Add(new MoonDay
                {
                    Date = date,
                    Phase = GetPhaseName(angle),
                    Angle = Math.Round(angle, 1),
                    Illumination = GetIllumination(angle)
                });
            }

            return days;
        }

        // 0 = new moon, 90 = first quarter, 180 = full moon, 270 = last quarter
        public double GetAngle(DateTimeOffset time)
        {
            double t = SkyMath.Centuries(time);
            return SkyMath.Normalize(SkyMath.MoonLongitude(t) - SkyMath.SunLongitude(t));
        }

        public int GetIllumination(double angle)
        {
            return (int)Math.Round((1 - SkyMath.Cos(angle)) / 2 * 100);
        }

        public string GetPhaseName(double angle)
        {
            // about half a day before and after the main phases
            double range = DegreesPerDay / 2;

            if (angle < range || angle >= 360 - range) return "New Moon";
            if (angle < 90 - range) return "Waxing Crescent";
            if (angle < 90 + range) return "First Quarter";
            if (angle < 180 - range) return "Waxing Gibbous";
            if (angle < 180 + range) return "Full Moon";
            if (angle < 270 - range) return "Waning Gibbous";
            if (angle < 270 + range) return "Last Quarter";
            return "Waning Crescent";
        }

        public DateTimeOffset FindNext(DateTimeOffset from, double target)
        {
            double degreesLeft = SkyMath.Normalize(target - GetAngle(from));
            var time = from.AddDays(degreesLeft / DegreesPerDay);

            // get closer to the exact moment with every step
            for (int i = 0; i < 6; i++)
            {
                double difference = SkyMath.Normalize(target - GetAngle(time));
                if (difference > 180) difference -= 360;

                time = time.AddDays(difference / DegreesPerDay);
            }

            return time;
        }
    }
}
