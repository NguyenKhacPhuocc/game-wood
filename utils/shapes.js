// Định nghĩa các khối gỗ cơ bản cho Wood Block Puzzle
// Mỗi khối được định nghĩa bằng mảng các tọa độ relative [row, col]

// Định nghĩa các khối gỗ đa dạng cho Wood Block Puzzle
export const SHAPES = {
    // ==========================================================
    // --- 1. CÁC KHỐI POLYMINO NHỎ (Đã lọc) ---
    // (Tất cả đều nhỏ hơn 4x4)
    // ==========================================================
    SINGLE: [[0, 0]],

    LINE_2_H: [[0, 0], [0, 1]],
    LINE_2_V: [[0, 0], [1, 0]],

    LINE_3_H: [[0, 0], [0, 1], [0, 2]],
    LINE_3_V: [[0, 0], [1, 0], [2, 0]],

    LINE_4_H: [[0, 0], [0, 1], [0, 2], [0, 3]],
    LINE_4_V: [[0, 0], [1, 0], [2, 0], [3, 0]],

    SQUARE_2: [[0, 0], [0, 1], [1, 0], [1, 1]], // 2x2
    // SQUARE_3 (3x3) được giữ lại vì 3 <= 4

    // ==========================================================
    // --- 2. 7 KHỐI TETROMINO CHUẨN (4 ô vuông) ---
    // (Tất cả đều nhỏ hơn 4x4)
    // ==========================================================

    // // Khối I (Kích thước tối đa 4x1 hoặc 1x4)
    I_SHAPE_H: [[0, 0], [0, 1], [0, 2], [0, 3]],
    I_SHAPE_V: [[0, 0], [1, 0], [2, 0], [3, 0]],

    // // Khối O (Kích thước 2x2)
    O_SHAPE: [[0, 0], [0, 1], [1, 0], [1, 1]],

    // // Khối T (Kích thước tối đa 3x2 hoặc 2x3)
    T_SHAPE_0: [[0, 1], [1, 0], [1, 1], [1, 2]],
    T_SHAPE_90: [[1, 0], [0, 1], [1, 1], [2, 1]],
    T_SHAPE_180: [[1, 0], [0, 1], [1, 1], [2, 1]],
    T_SHAPE_270: [[0, 0], [0, 1], [0, 2], [1, 1]],

    // Khối L (Kích thước tối đa 3x2 hoặc 2x3)
    L_SHAPE_0: [[0, 0], [0, 1], [0, 2], [1, 2]],
    L_SHAPE_90: [[0, 1], [1, 1], [2, 1], [2, 0]],
    L_SHAPE_180: [[0, 0], [1, 0], [1, 1], [1, 2]],
    L_SHAPE_270: [[0, 0], [1, 0], [2, 0], [0, 1]],

    // Khối J (Kích thước tối đa 3x2 hoặc 2x3)
    J_SHAPE_0: [[1, 0], [1, 1], [1, 2], [0, 2]],
    J_SHAPE_90: [[0, 0], [0, 1], [1, 1], [2, 1]],
    J_SHAPE_180: [[0, 2], [1, 0], [1, 1], [1, 2]],
    J_SHAPE_270: [[0, 0], [1, 0], [2, 0], [2, 1]],

    // Khối S (Kích thước tối đa 3x2 hoặc 2x3)
    S_SHAPE_H: [[0, 1], [0, 2], [1, 0], [1, 1]],
    S_SHAPE_V: [[0, 0], [1, 0], [1, 1], [2, 1]],

    // Khối Z (Kích thước tối đa 3x2 hoặc 2x3)
    Z_SHAPE_H: [[0, 0], [0, 1], [1, 1], [1, 2]],
    Z_SHAPE_V: [[1, 0], [2, 0], [0, 1], [1, 1]],

    // ==========================================================
    // --- 3. CÁC KHỐI POLYMINO LỚN HƠN VÀ BIẾN THỂ CỦA BẠN (Đã lọc) ---
    // ==========================================================

    // Các khối 4 ô (Tên cũ của bạn) - Vẫn giữ lại do 3x2
    BIG_L: [[0, 0], [1, 0], [2, 0], [2, 1]],
    BIG_L_REVERSE: [[0, 1], [1, 1], [2, 1], [2, 0]],
    BIG_L_RIGHT: [[0, 0], [0, 1], [0, 2], [1, 0]],
    BIG_L_LEFT: [[0, 0], [0, 1], [0, 2], [1, 2]],
    BIG_L_UP: [[0, 0], [1, 0], [1, 1], [1, 2]],
    BIG_L_DOWN: [[0, 2], [1, 0], [1, 1], [1, 2]],

    // Khối T, Z, S (Lớn hơn) - Vẫn giữ lại do 3x2 hoặc 3x3
    Z_SHAPE_REVERSE: [[0, 1], [0, 2], [1, 0], [1, 1]], // 2x3

    // Khối Cross / Plus / U
    CORNER_3x3: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], // 3x3

    // Khối đặc biệt
    STEP: [[0, 0], [1, 0], [1, 1], [2, 1]], // 3x2
    BLOCK_3x2: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], // 3x2
    BLOCK_2x3: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], // 2x3

    // Khối Vuông Lớn
    SQUARE_3: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2],
    [2, 0], [2, 1], [2, 2]], // 3x3
};
// Mảng chứa tất cả các khối có thể sử dụng
export const ALL_SHAPES = Object.values(SHAPES);

// Hàm tạo khối ngẫu nhiên
export function getRandomShape() {
    const shapeKeys = Object.keys(SHAPES);
    const randomKey = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
    return {
        id: randomKey,
        shape: SHAPES[randomKey],
        color: getRandomColor()
    };
}

// Hàm tạo 3 khối ngẫu nhiên mới
export function generateNewPieces() {
    return [
        getRandomShape(),
        getRandomShape(),
        getRandomShape()
    ];
}

// Hàm tạo màu ngẫu nhiên cho khối
function getRandomColor() {
    const colors = [
        '#FF7F50', // Coral
        '#6495ED', // Cornflower Blue
        '#9ACD32', // Yellow Green
        '#BA55D3', // Medium Orchid
        '#FFD700', // Gold
        '#20B2AA', // Light Sea Green
        '#FA8072', // Salmon
        '#A0522D', // Sienna
        '#4682B4', // Steel Blue
        '#DDA0DD', // Plum
        '#7CFC00', // Lawn Green
        '#FF6347', // Tomato
        '#40E0D0', // Turquoise
        '#9370DB', // Medium Purple
        '#F4A460'  // Sandy Brown
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Hàm kiểm tra xem khối có thể xoay được không (cho tương lai)
export function canRotate(shape) {
    // Một số khối đối xứng không cần xoay
    const symmetricShapes = ['SQUARE', 'SINGLE'];
    return !symmetricShapes.includes(shape.id);
}

// Hàm xoay khối 90 độ (cho tương lai)
export function rotateShape(shape) {
    if (!canRotate(shape)) return shape;

    const rotated = shape.map(([row, col]) => [-col, row]);
    const minRow = Math.min(...rotated.map(([row]) => row));
    const minCol = Math.min(...rotated.map(([, col]) => col));

    return rotated.map(([row, col]) => [row - minRow, col - minCol]);
}

