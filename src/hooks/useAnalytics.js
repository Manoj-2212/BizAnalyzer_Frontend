import { useState } from 'react';
import { useApi } from './useApi';

export function useAnalytics() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState('');
  const { data, error, busy, reload } = useApi(
    `/analytics?year=${year}${month ? `&month=${month}` : ''}`
  );
  const years = data?.years?.includes(year) ? data.years : [year, ...(data?.years || [])];
  return {
    data, error, busy, year, month,
    refresh: () => reload({ fresh: true }),
    picker: {
      years, year, month,
      onYear: (y) => { setYear(y); setMonth(''); },
      onMonth: setMonth
    }
  };
}
