import { NextResponse } from 'next/server';
import { SHAPES, generateNewPieces } from '../../../utils/shapes';

// Hàm kiểm tra xem khối có thể đặt tại vị trí đó không
function checkPlacement(grid, piece, row, col) {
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
}

// Hàm đặt khối vào lưới
function placePiece(grid, piece, row, col) {
    const newGrid = grid.map(row => [...row]); // Deep copy
    const shape = piece.shape;

    for (const [relativeRow, relativeCol] of shape) {
        const newRow = row + relativeRow;
        const newCol = col + relativeCol;
        newGrid[newRow][newCol] = piece.color || '#FF6B6B';
    }

    return newGrid;
}

// Hàm kiểm tra và xóa các hàng/cột đầy
function checkAndClearLines(grid) {
    let newGrid = grid.map(row => [...row]); // Deep copy
    let scoreDelta = 0;
    let clearedRows = [];
    let clearedCols = [];

    // Kiểm tra các hàng
    for (let row = 0; row < 9; row++) {
        let isRowFull = true;
        for (let col = 0; col < 9; col++) {
            if (newGrid[row][col] === 0) {
                isRowFull = false;
                break;
            }
        }

        if (isRowFull) {
            clearedRows.push(row);
            // Xóa hàng
            for (let col = 0; col < 9; col++) {
                newGrid[row][col] = 0;
            }
            scoreDelta += 9; // 9 điểm cho mỗi hàng
        }
    }

    // Kiểm tra các cột
    for (let col = 0; col < 9; col++) {
        let isColFull = true;
        for (let row = 0; row < 9; row++) {
            if (newGrid[row][col] === 0) {
                isColFull = false;
                break;
            }
        }

        if (isColFull) {
            clearedCols.push(col);
            // Xóa cột
            for (let row = 0; row < 9; row++) {
                newGrid[row][col] = 0;
            }
            scoreDelta += 9; // 9 điểm cho mỗi cột
        }
    }

    // Bonus điểm nếu xóa cả hàng và cột cùng lúc
    if (clearedRows.length > 0 && clearedCols.length > 0) {
        scoreDelta += clearedRows.length * clearedCols.length * 5; // Bonus
    }

    return {
        grid: newGrid,
        scoreDelta,
        clearedRows,
        clearedCols
    };
}

// Hàm kiểm tra xem khối có thể đặt ở bất cứ đâu không
function canPlacePiece(grid, piece) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (checkPlacement(grid, piece, row, col)) {
                return true;
            }
        }
    }
    return false;
}

// Hàm kiểm tra Game Over
function checkGameOver(grid, nextPieces) {
    // Kiểm tra xem có khối nào có thể đặt được không
    for (const piece of nextPieces) {
        if (canPlacePiece(grid, piece)) {
            return false; // Vẫn có thể chơi tiếp
        }
    }
    return true; // Game Over
}

// Hàm kiểm tra Game Over với tất cả khối hiện tại
function checkGameOverWithAllPieces(grid, allPieces) {
    // Kiểm tra xem có khối nào có thể đặt được không
    for (const piece of allPieces) {
        if (canPlacePiece(grid, piece)) {
            return false; // Vẫn có thể chơi tiếp
        }
    }
    return true; // Game Over
}

// Hàm tạo lưới mới
function createEmptyGrid() {
    return Array(9).fill(null).map(() => Array(9).fill(0));
}

export async function POST(request) {
    try {
        const { grid, piece, row, col, score, nextPieces } = await request.json();

        // Validate input
        if (!grid || !piece || row === undefined || col === undefined) {
            return NextResponse.json(
                { error: 'Missing required parameters' },
                { status: 400 }
            );
        }

        // Kiểm tra xem khối có thể đặt được không
        if (!checkPlacement(grid, piece, row, col)) {
            return NextResponse.json(
                { error: 'Cannot place piece at this position' },
                { status: 400 }
            );
        }

        // Đặt khối vào lưới
        let newGrid = placePiece(grid, piece, row, col);

        // Kiểm tra và xóa các hàng/cột đầy
        const clearResult = checkAndClearLines(newGrid);
        newGrid = clearResult.grid;
        const scoreDelta = clearResult.scoreDelta;
        const newScore = (score || 0) + scoreDelta;

        // Tạo 1 khối mới
        const newPiece = generateNewPieces()[0];

        // Kiểm tra Game Over với khối mới
        const isGameOver = checkGameOver(newGrid, [newPiece]);

        return NextResponse.json({
            success: true,
            newGrid,
            scoreDelta,
            newScore,
            nextPieces: [newPiece], // Chỉ trả về 1 khối mới
            isGameOver,
            clearedRows: clearResult.clearedRows,
            clearedCols: clearResult.clearedCols
        });

    } catch (error) {
        console.error('Game API Error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// API để khởi tạo game mới
export async function GET() {
    try {
        const initialGrid = createEmptyGrid();
        const initialPieces = generateNewPieces();

        return NextResponse.json({
            success: true,
            grid: initialGrid,
            score: 0,
            nextPieces: initialPieces,
            isGameOver: false
        });

    } catch (error) {
        console.error('Game Init API Error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
