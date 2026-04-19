export interface WeatherData {
  location: {
    name: string;
    region: string;
    country: string;
  };
  current: {
    condition: {
      text: string;
      code: number;
    };
    temp_c: number;
    is_day: number;
  };
}
