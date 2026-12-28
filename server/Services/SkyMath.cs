namespace SunMoon.Api.Services
{
    public static class SkyMath
    {
        // centuries since January 1, 2000 at noon
        public static double Centuries(DateTimeOffset time)
        {
            double days = (time.UtcDateTime - new DateTime(2000, 1, 1, 12, 0, 0, DateTimeKind.Utc)).TotalDays;
            return days / 36525;
        }

        public static double Sin(double degrees)
        {
            return Math.Sin(degrees * Math.PI / 180);
        }

        public static double Cos(double degrees)
        {
            return Math.Cos(degrees * Math.PI / 180);
        }

        public static double ToDegrees(double radians)
        {
            return radians * 180 / Math.PI;
        }

        // keeps an angle between 0 and 360
        public static double Normalize(double degrees)
        {
            double result = degrees % 360;
            return result < 0 ? result + 360 : result;
        }

        public static double SunLongitude(double t)
        {
            double meanLongitude = 280.46646 + 36000.76983 * t;
            double anomaly = 357.52911 + 35999.05029 * t;

            double center = (1.914602 - 0.004817 * t) * Sin(anomaly)
                + 0.019993 * Sin(2 * anomaly)
                + 0.000289 * Sin(3 * anomaly);

            return Normalize(meanLongitude + center - 0.00569);
        }

        public static double MoonLongitude(double t)
        {
            double meanLongitude = 218.3164477 + 481267.88123421 * t;
            double d = 297.8501921 + 445267.1114034 * t;
            double sun = 357.5291092 + 35999.0502909 * t;
            double moon = 134.9633964 + 477198.8675055 * t;
            double f = 93.2720950 + 483202.0175233 * t;

            double longitude = meanLongitude
                + 6.288774 * Sin(moon)
                + 1.274027 * Sin(2 * d - moon)
                + 0.658314 * Sin(2 * d)
                + 0.213618 * Sin(2 * moon)
                - 0.185116 * Sin(sun)
                - 0.114332 * Sin(2 * f)
                + 0.058793 * Sin(2 * d - 2 * moon)
                + 0.057066 * Sin(2 * d - sun - moon)
                + 0.053322 * Sin(2 * d + moon)
                + 0.045758 * Sin(2 * d - sun)
                - 0.040923 * Sin(sun - moon)
                - 0.034720 * Sin(d)
                - 0.030383 * Sin(sun + moon)
                + 0.015327 * Sin(2 * d - 2 * f);

            return Normalize(longitude);
        }
    }
}
