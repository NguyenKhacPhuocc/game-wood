'use client';

import { useState } from 'react';
import styles from './PlayerNameInput.module.css';

export default function PlayerNameInput({ currentName, onNameSet }) {
  const [name, setName] = useState(currentName);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    if (!name.trim()) return;
    onNameSet(name.trim());
    setIsEditing(false);
  };

  return (
    <div className={styles.container}>
      {isEditing || !currentName ? (
        <div className={styles.form}>
          <input
            type="text"
            placeholder="Enter your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={styles.input}
          />
          <button onClick={handleSave} className={styles.button}>
            Save
          </button>
        </div>
      ) : (
        <div className={styles.display}>
          <span>
            Player: <span className={styles.playerName}>{currentName}</span>
          </span>
          <button onClick={() => setIsEditing(true)} className={`${styles.button} ${styles.editButton}`}>
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
