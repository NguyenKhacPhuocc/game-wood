import { useScores } from '../lib/useScores';
import styles from './Leaderboard.module.css';

export default function Leaderboard() {
  const { scores, isLoading, isError, mutate } = useScores();

  const sortedScores = scores ? [...scores].sort((a, b) => b.score - a.score) : [];

  return (
    <div className={styles.leaderboardContainer}>
      <h2 className={styles.title}>🏆 Leaderboard</h2>

      {/* <div className={styles.controls}>
        <button onClick={() => mutate()} className={styles.button}>
          Refresh
        </button>
      </div> */}

      {isLoading && <p style={{ textAlign: 'center', marginTop: '12px' }}>Loading...</p>}
      {isError && <p className={styles.error}>Failed to load scores.</p>}
      {!isLoading && !isError && scores && scores.length > 0 ? (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.header}>#</th>
                <th className={styles.header}>Player</th>
                <th className={styles.header}>Score</th>
              </tr>
            </thead>
            <tbody>
              {sortedScores.map((score, index) => (
                <tr key={score.id} className={styles.row}>
                  <td className={styles.cell}>{index + 1}</td>
                  <td className={styles.cell}>{score.name}</td>
                  <td className={styles.cell}>{score.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !isLoading && <p className={styles.emptyMessage}>No scores yet. Be the first!</p>
      )}
    </div>
  );
}
