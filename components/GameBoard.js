import { useState, useEffect, useRef } from 'react';
import { useSWRConfig } from 'swr';
import styles from './GameBoard.module.css';

export default function GameBoard({ playerName }) {
    const [grid, setGrid] = useState(Array(9).fill(null).map(() => Array(9).fill(0)));
    const [score, setScore] = useState(0);
    const [nextPieces, setNextPieces] = useState([]);
    const [isGameOver, setIsGameOver] = useState(false);
    const [draggedPiece, setDraggedPiece] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [ghostPosition, setGhostPosition] = useState(null);

    const gameBoardRef = useRef(null);
    const dragPreviewRef = useRef(null);
    const { mutate } = useSWRConfig();

    // Grid constants to keep math consistent with CSS
    const GRID_SIZE = 9;           // 9x9
    const GRID_PADDING = 5;        // matches .gameBoard { padding: 5px }
    const GRID_GAP = 0;            // matches .gameBoard { gap: 1px }
    const DRAG_OFFSET_Y = 90;     // show preview above cursor by 100px
    const DRAG_OFFSET_X = 30;     // show preview above cursor by 100px

    // Gửi điểm số khi game kết thúc
    const submitScore = async (finalScore) => {
        console.log('Submitting score:', finalScore, 'for player:', playerName);
        if (!playerName) return; // Không gửi nếu không có tên

        try {
            await fetch('/api/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: playerName,
                    score: finalScore,
                }),
            });
            console.log('Score submitted successfully!');
            mutate('/api/scores');
        } catch (error) {
            console.error('Failed to submit score:', error);
        }
    };

    // Khởi tạo game
    const initializeGame = async () => {
        try {
            const response = await fetch('/api/game');
            const data = await response.json();

            if (data.success) {
                setGrid(data.grid);
                setScore(data.score);
                setNextPieces(data.nextPieces);
                setIsGameOver(data.isGameOver);
                setGameStarted(true);
            }
        } catch (error) {
            console.error('Error initializing game:', error);
        }
    };

    // Kiểm tra vị trí có thể đặt khối
    const checkPlacement = (grid, piece, row, col) => {
        if (!piece || !piece.shape) return false;

        const shape = piece.shape;

        // Kiểm tra từng ô của khối
        for (const [relativeRow, relativeCol] of shape) {
            const newRow = row + relativeRow;
            const newCol = col + relativeCol;

            // Kiểm tra biên lưới
            if (newRow < 0 || newRow >= 9 || newCol < 0 || newCol >= 9) {
                return false;
            }

            // Kiểm tra ô đã được chiếm
            if (grid[newRow][newCol] !== 0) {
                return false;
            }
        }

        return true;
    };

    // Kiểm tra Game Over với tất cả khối hiện tại
    const checkGameOverWithAllPieces = (grid, allPieces) => {
        // Kiểm tra xem có khối nào có thể đặt được không
        for (const piece of allPieces) {
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (checkPlacement(grid, piece, row, col)) {
                        console.log('Still possible to place a piece');
                        return false; // Vẫn có thể chơi tiếp
                    }
                }
            }
        }
        console.log('Game Over!');
        return true; // Game Over
    };

    // Xử lý đặt khối
    const handlePlacePiece = async (piece, row, col, pieceIndex) => {
        try {
            const response = await fetch('/api/game', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    grid,
                    piece,
                    row,
                    col,
                    score,
                    nextPieces
                }),
            });

            const data = await response.json();

            if (data.success) {
                setGrid(data.newGrid);
                setScore(data.newScore);

                // Cập nhật nextPieces: đẩy khối đã dùng lên, thêm khối mới vào cuối
                const newNextPieces = [...nextPieces];
                newNextPieces.splice(pieceIndex, 1); // Xóa khối đã dùng
                newNextPieces.push(data.nextPieces[0]); // Thêm khối mới vào cuối

                setNextPieces(newNextPieces);

                // Kiểm tra Game Over với tất cả khối hiện tại
                const isGameOverResult = checkGameOverWithAllPieces(data.newGrid, newNextPieces);
                setIsGameOver(isGameOverResult);

                // Hiệu ứng xóa hàng/cột
                if (data.clearedRows.length > 0 || data.clearedCols.length > 0) {
                    // Có thể thêm animation ở đây
                    console.log('Lines cleared!', data.clearedRows, data.clearedCols);
                }
            } else {
                console.error('Cannot place piece:', data.error);
            }
        } catch (error) {
            console.error('Error placing piece:', error);
        }
    };

    // Bắt đầu kéo
    const handleDragStart = (e, piece, pieceIndex) => {
        if (e.preventDefault) {
            e.preventDefault();
        }
        if (e.stopPropagation) {
            e.stopPropagation();
        }

        setDraggedPiece({ ...piece, index: pieceIndex });
        setIsDragging(true);

        // Tính toán tọa độ chính xác của con trỏ chuột
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        // Đặt vị trí ban đầu của drag preview ngay lập tức
        if (dragPreviewRef.current) {
            dragPreviewRef.current.style.left = `${mouseX - DRAG_OFFSET_X}px`;
            dragPreviewRef.current.style.top = `${mouseY - DRAG_OFFSET_Y}px`;
            dragPreviewRef.current.style.display = 'block';
        }
    };

    // Kết thúc kéo
    const handleDragEnd = (e) => {
        if (!draggedPiece || !isDragging) return;

        const gameBoard = gameBoardRef.current;
        if (!gameBoard) return;

        const rect = gameBoard.getBoundingClientRect();
        const innerW = rect.width - GRID_PADDING * 2 - GRID_GAP * (GRID_SIZE - 1);
        const cellSize = innerW / GRID_SIZE;
        const x = e.clientX - DRAG_OFFSET_X - rect.left - GRID_PADDING;
        const y = e.clientY - DRAG_OFFSET_Y - rect.top - GRID_PADDING;

        // Tính toán vị trí ô lưới (tính cả gap)
        const col = Math.floor(x / (cellSize + GRID_GAP));
        const row = Math.floor(y / (cellSize + GRID_GAP));

        // Kiểm tra vị trí hợp lệ
        if (row >= 0 && row < 9 && col >= 0 && col < 9) {
            handlePlacePiece(draggedPiece, row, col, draggedPiece.index);
        }

        // Ẩn drag preview
        if (dragPreviewRef.current) {
            dragPreviewRef.current.style.display = 'none';
        }

        setDraggedPiece(null);
        setIsDragging(false);
        setGhostPosition(null);
    };

    // Cập nhật vị trí kéo
    const handleMouseMove = (e) => {
        if (!isDragging || !dragPreviewRef.current) return;

        const preview = dragPreviewRef.current;
        const x = e.clientX - DRAG_OFFSET_X;
        const y = e.clientY - DRAG_OFFSET_Y;

        preview.style.left = `${x}px`;
        preview.style.top = `${y}px`;

        // Tính toán ghost position
        const gameBoard = gameBoardRef.current;
        if (gameBoard && draggedPiece) {
            const rect = gameBoard.getBoundingClientRect();
            const innerW = rect.width - GRID_PADDING * 2 - GRID_GAP * (GRID_SIZE - 1);
            const cellSize = innerW / GRID_SIZE;
            const relativeX = e.clientX - rect.left - DRAG_OFFSET_X - GRID_PADDING;
            const relativeY = e.clientY - rect.top - DRAG_OFFSET_Y - GRID_PADDING;

            // Tính toán vị trí ô lưới (tính cả gap)
            const col = Math.floor(relativeX / (cellSize + GRID_GAP));
            const row = Math.floor(relativeY / (cellSize + GRID_GAP));

            // Cập nhật ghost position
            if (row >= 0 && row < 9 && col >= 0 && col < 9) {
                const valid = checkPlacement(grid, draggedPiece, row, col);
                setGhostPosition({ row, col, valid });
            } else {
                setGhostPosition(null);
            }
        }
    };

    // Render khối gỗ
    const renderPiece = (piece, size = 30) => {
        if (!piece || !piece.shape) return null;

        // Tính toán kích thước container dựa trên shape
        const maxRow = Math.max(...piece.shape.map(([row]) => row));
        const maxCol = Math.max(...piece.shape.map(([, col]) => col));
        const containerWidth = (maxCol + 1) * size;
        const containerHeight = (maxRow + 1) * size;

        return (
            <div
                className={styles.piece}
                style={{
                    width: containerWidth,
                    height: containerHeight,
                    position: 'relative'
                }}
            >
                {piece.shape.map(([row, col], index) => (
                    <div
                        key={index}
                        className={styles.pieceBlock}
                        style={{
                            position: 'absolute',
                            left: col * size,
                            top: row * size,
                            width: size,
                            height: size,
                            backgroundColor: piece.color,
                            border: '1px solid rgba(255,255,255,0.3)',
                            borderRadius: '2px'
                        }}
                    />
                ))}
            </div>
        );
    };

    // Render ghost piece
    const renderGhostPiece = () => {
        if (!ghostPosition || !draggedPiece) return null;

        const { row, col, valid } = ghostPosition;
        const gameBoard = gameBoardRef.current;
        if (!gameBoard) return null;

        const rect = gameBoard.getBoundingClientRect();
        const innerW = rect.width - GRID_PADDING * 2 - GRID_GAP * (GRID_SIZE - 1);
        const cellSize = innerW / GRID_SIZE;

        return (
            <div
                className={styles.ghostPiece}
                style={{
                    position: 'absolute',
                    left: GRID_PADDING + col * (cellSize + GRID_GAP),
                    top: GRID_PADDING + row * (cellSize + GRID_GAP),
                    pointerEvents: 'none',
                    zIndex: 1,
                }}
            >
                {draggedPiece.shape.map(([relativeRow, relativeCol], index) => {
                    const absRow = row + relativeRow;
                    const absCol = col + relativeCol;

                    // Nếu nằm ngoài grid thì coi như invalid
                    const outOfBounds =
                        absRow < 0 || absRow >= GRID_SIZE || absCol < 0 || absCol >= GRID_SIZE;

                    // Ô đã có sẵn giá trị (bị chồng lên)
                    const occupied = !outOfBounds && grid[absRow][absCol] !== 0;

                    // Chọn màu từng ô
                    let color;
                    if (!valid) {
                        color = 'rgba(128,128,128,0.6)'; // toàn khối không hợp lệ
                    } else if (occupied) {
                        color = 'rgba(255,0,0,0.6)'; // ô bị đè
                    } else {
                        color = 'rgba(0,255,0,0.6)'; // ô hợp lệ
                    }

                    return (
                        <div
                            key={index}
                            className={styles.ghostBlock}
                            style={{
                                position: 'absolute',
                                left: relativeCol * (cellSize + GRID_GAP),
                                top: relativeRow * (cellSize + GRID_GAP),
                                width: cellSize,
                                height: cellSize,
                                backgroundColor: color,
                                border: '2px solid rgba(255,255,255,0.4)',
                                borderRadius: '3px',
                            }}
                        />
                    );
                })}
            </div>
        );
    };


    // Render lưới game
    const renderGrid = () => {
        return grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
                <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`${styles.gridCell} ${cell ? styles.filled : styles.empty}`}
                    style={{ backgroundColor: cell || '#f0f0f0' }}
                />
            ))
        );
    };

    // Render khối tiếp theo
    const renderNextPieces = () => {
        return nextPieces.map((piece, index) => (
            <div
                key={index}
                className={styles.nextPiece}
                onMouseDown={(e) => handleDragStart(e, piece, index)}
                onTouchStart={(e) => {
                    e.preventDefault();
                    const touch = e.touches[0];
                    // Tạo event object giả lập mouse event từ touch
                    const mouseEvent = {
                        clientX: touch.clientX,
                        clientY: touch.clientY,
                        preventDefault: () => e.preventDefault(),
                        stopPropagation: () => e.stopPropagation()
                    };
                    handleDragStart(mouseEvent, piece, index);
                }}
                onTouchMove={(e) => {
                    e.preventDefault();
                }}
                onTouchEnd={(e) => {
                    e.preventDefault();
                }}
            >
                {renderPiece(piece, 20)}
            </div>
        ));
    };

    useEffect(() => {
        if (!gameStarted) {
            initializeGame();
        }
    }, [gameStarted]);

    useEffect(() => {
        console.log('isGameOver state changed:', isGameOver);
        if (isGameOver) {
            submitScore(score);
        }
    }, [isGameOver]);

    useEffect(() => {
        if (isDragging) {
            const handleMouseMoveWrapper = (e) => {
                e.preventDefault();
                handleMouseMove(e);
            };

            const handleTouchMoveWrapper = (e) => {
                e.preventDefault();
                if (e.touches[0]) {
                    const touch = e.touches[0];
                    // Tạo event object giả lập mouse event từ touch
                    const mouseEvent = {
                        clientX: touch.clientX,
                        clientY: touch.clientY
                    };
                    handleMouseMove(mouseEvent);
                }
            };

            const handleTouchEndWrapper = (e) => {
                e.preventDefault();
                if (e.changedTouches[0]) {
                    const touch = e.changedTouches[0];
                    // Tạo event object giả lập mouse event từ touch
                    const mouseEvent = {
                        clientX: touch.clientX,
                        clientY: touch.clientY
                    };
                    handleDragEnd(mouseEvent);
                }
            };

            document.addEventListener('mousemove', handleMouseMoveWrapper, { passive: false });
            document.addEventListener('mouseup', handleDragEnd);
            document.addEventListener('touchmove', handleTouchMoveWrapper, { passive: false });
            document.addEventListener('touchend', handleTouchEndWrapper, { passive: false });

            return () => {
                document.removeEventListener('mousemove', handleMouseMoveWrapper);
                document.removeEventListener('mouseup', handleDragEnd);
                document.removeEventListener('touchmove', handleTouchMoveWrapper);
                document.removeEventListener('touchend', handleTouchEndWrapper);
            };
        }
    }, [isDragging, draggedPiece]);

    if (!gameStarted) {
        return <div className={styles.loading}>Đang khởi tạo game...</div>;
    }

    return (
        <div className={styles.gameContainer}>
            <div className={styles.gameHeader}>
                <h1>Wood Block Puzzle</h1>
                <div className={styles.score}>Điểm: {score}</div>
            </div>

            <div className={styles.gameContent}>
                <div className={styles.gameBoard} ref={gameBoardRef}>
                    {renderGrid()}
                    {renderGhostPiece()}
                </div>

                <div className={styles.sidePanel}>
                    <h3>Khối tiếp theo:</h3>
                    <div className={styles.nextPiecesContainer}>
                        {renderNextPieces()}
                    </div>
                </div>
            </div>

            {isGameOver && (
                <div className={styles.gameOver}>
                    <h2>Game Over!</h2>
                    <p>Điểm cuối: {score}</p>
                    <button onClick={initializeGame} className={styles.restartButton}>
                        Chơi lại
                    </button>
                </div>
            )}

            {/* Drag preview */}
            {isDragging && draggedPiece && (
                <div
                    ref={dragPreviewRef}
                    className={styles.dragPreview}
                >
                    {renderPiece(draggedPiece, 30)}
                </div>
            )}
        </div>
    );
}