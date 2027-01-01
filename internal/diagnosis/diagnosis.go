package diagnosis

type Question struct {
	ID      string   `json:"id"`
	Topic   string   `json:"topic"`
	Prompt  string   `json:"prompt"`
	Choices []string `json:"choices"`
}

type entry struct {
	Question
	correct     int
	explanation string
	exercise    string
}

type Result struct {
	Correct      bool   `json:"correct"`
	CorrectIndex int    `json:"correctIndex"`
	Explanation  string `json:"explanation"`
	Exercise     string `json:"exercise"`
}

var questions = []entry{
	{Question{"db-atomicity", "データベース", "注文登録と在庫減少を両方成功させるか、両方失敗させるために利用する性質は？", []string{"可用性", "原子性", "キャッシュ"}}, 1, "トランザクションの原子性は、一連の変更がすべて適用されるか全く適用されないことを保証します。", "Goで注文登録と在庫減少を1トランザクションにまとめ、途中で失敗した場合に両方ロールバックされるテストを書く。"},
	{Question{"http-retry", "ネットワーク", "クライアントがタイムアウトした注文作成APIを再試行する。二重登録を防ぐのに適した設計は？", []string{"毎回異なる注文IDを生成する", "リクエストを長時間待たせる", "冪等性キーと一意制約を組み合わせる"}}, 2, "同じキーの再試行を同一操作として扱い、DBの一意制約で競合時にも重複を防ぎます。", "同じ冪等性キーで2回POSTし、保存された注文が1件だけであることをテストする。"},
	{Question{"go-context", "Go・並行処理", "HTTPクライアントの接続が切断された。不要になったDB問い合わせを中止するためにハンドラーから伝播すべきものは？", []string{"request.Context()", "新しいcontext.Background()", "グローバルなbool変数"}}, 0, "リクエストのContextを下流の処理に渡すことで、キャンセルや期限を伝播できます。", "GoのhttptestでキャンセルされたContextを渡し、下流が終了することを確認する。"},
}

func Questions() []Question {
	result := make([]Question, 0, len(questions))
	for _, item := range questions {
		q := item.Question
		q.Choices = append([]string(nil), q.Choices...)
		result = append(result, q)
	}
	return result
}

func Grade(id string, answer int) (Result, bool) {
	for _, item := range questions {
		if item.ID == id && answer >= 0 && answer < len(item.Choices) {
			return Result{answer == item.correct, item.correct, item.explanation, item.exercise}, true
		}
	}
	return Result{}, false
}
