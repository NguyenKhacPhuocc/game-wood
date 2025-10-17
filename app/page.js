'use client';

import { useState } from 'react';
import GameBoard from '../components/GameBoard';
import PlayerNameInput from '../components/PlayerNameInput';
import Leaderboard from '../components/Leaderboard';
import './globals.css';

export default function Home() {
    const [playerName, setPlayerName] = useState('');

    return (
        <main className="main">
            <PlayerNameInput currentName={playerName} onNameSet={setPlayerName} />
            <p style={{ textAlign: 'center', marginBottom: '5px', color: "#C5C5CC" }}>Please enter a name to save the score.</p>

            <GameBoard playerName={playerName} />

            <Leaderboard />
        </main>
    );
}

