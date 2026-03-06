export class ClassroomDynamics {
    public numStudents: number;
    public numObjects: number;
    public alpha: number;
    public beta: number;

    public R: number[][];
    public A: number[][];

    /**
     * 仮想学級の人間関係シミュレータの初期化
     * 
     * @param numStudents クラスの生徒数 (N)
     * @param numObjects 趣味や価値観など、対象物の数 (M)
     * @param alpha 価値観の一致が人間関係に与える影響度（重み）
     * @param beta 同調圧力（他者の人間関係）が与える影響度（重み）
     */
    constructor(numStudents: number, numObjects: number, alpha: number = 0.05, beta: number = 0.1) {
        this.numStudents = numStudents;
        this.numObjects = numObjects;
        this.alpha = alpha;
        this.beta = beta;

        // 生徒同士の関係性マトリクス R [-1, 1] をランダムに初期化
        // 1:親友, 0:無関心, -1:敵対
        this.R = Array.from({ length: numStudents }, () => Array(numStudents).fill(0));
        for (let i = 0; i < numStudents; i++) {
            for (let j = 0; j < numStudents; j++) {
                if (i !== j) {
                    this.R[i][j] = (Math.random() - 0.5); // [-0.5, 0.5)
                }
            }
        }
        // 初期状態を対称行列（相互関係）にする
        for (let i = 0; i < numStudents; i++) {
            for (let j = 0; j < numStudents; j++) {
                const avg = (this.R[i][j] + this.R[j][i]) / 2;
                this.R[i][j] = avg;
                this.R[j][i] = avg;
            }
        }

        // 対象物（趣味や価値観）に対する態度マトリクス A [-1, 1] をランダムに初期化
        // 1:好き, -1:嫌い
        this.A = Array.from({ length: numStudents }, () => Array(numObjects).fill(0));
        for (let i = 0; i < numStudents; i++) {
            for (let j = 0; j < numObjects; j++) {
                this.A[i][j] = (Math.random() * 2) - 1; // [-1, 1)
            }
        }
    }

    /**
     * 構造的均衡理論（P-O-Xモデル）に基づく人間関係の自動更新を1ステップ進める
     */
    public updateRelationships(): number[][] {
        const N = this.numStudents;
        const M = this.numObjects;

        // 1. 「共通の好きなもの/嫌いなもの」による引力計算 (C)
        // C_ij = A_i と A_j の内積
        const C = Array.from({ length: N }, () => Array(N).fill(0));
        for (let i = 0; i < N; i++) {
            for (let j = 0; j < N; j++) {
                let sum = 0;
                for (let k = 0; k < M; k++) {
                    sum += this.A[i][k] * this.A[j][k];
                }
                C[i][j] = sum;
            }
        }

        // 2. 「グループ内で浮いている子を嫌う」同調圧力の計算 (S)
        // S_ij = R_ik と R_kj の積の総和
        const S = Array.from({ length: N }, () => Array(N).fill(0));
        for (let i = 0; i < N; i++) {
            for (let j = 0; j < N; j++) {
                let sum = 0;
                for (let k = 0; k < N; k++) {
                    sum += this.R[i][k] * this.R[k][j];
                }
                S[i][j] = sum;
            }
        }

        // 3. 関係性の更新（tanh関数を使用して -1 から 1 の範囲に収束させる）
        // R(t+1) = tanh( R(t) + α*C + β*S )
        const R_new = Array.from({ length: N }, () => Array(N).fill(0));
        for (let i = 0; i < N; i++) {
            for (let j = 0; j < N; j++) {
                if (i === j) {
                    R_new[i][j] = 0; // 自分自身への関係値は変動させず0を維持
                } else {
                    const val = this.R[i][j] + this.alpha * C[i][j] + this.beta * S[i][j];
                    R_new[i][j] = Math.tanh(val);
                }
            }
        }

        // 状態を更新
        this.R = R_new;
        return this.R;
    }
}
