import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((res) => res.json());

export function useScores() {
  const { data, error, mutate } = useSWR('/api/scores', fetcher);

  return {
    scores: data,
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
}
