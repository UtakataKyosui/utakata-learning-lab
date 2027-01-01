package route

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestQuestionsDoNotExposeAnswers(t *testing.T) {
	w := httptest.NewRecorder()
	GET(w, httptest.NewRequest(http.MethodGet, "/api/diagnosis", nil))
	if w.Code != 200 || !strings.Contains(w.Body.String(), "db-atomicity") || strings.Contains(w.Body.String(), "correctIndex") || strings.Contains(w.Body.String(), "explanation") {
		t.Fatalf("unexpected questions: %d %s", w.Code, w.Body.String())
	}
}

func TestGrade(t *testing.T) {
	for _, tc := range []struct {
		input  string
		status int
		want   string
	}{
		{`{"id":"db-atomicity","answer":1}`, 200, `"correct":true`},
		{`{"id":"db-atomicity","answer":0}`, 200, `"correct":false`},
		{`{"id":"db-atomicity","answer":2}`, 200, `"correctIndex":1`},
		{`{"id":"unknown","answer":0}`, 400, `invalid_answer`},
		{`{"id":"db-atomicity"}`, 400, `invalid_answer`},
		{`{"id":"db-atomicity","answer":-1}`, 400, `invalid_answer`},
		{`{"id":"db-atomicity","answer":1} {}`, 400, `invalid_answer`},
		{`{"id":"db-atomicity","answer":1,"extra":"bad"}`, 400, `invalid_answer`},
	} {
		w := httptest.NewRecorder()
		POST(w, httptest.NewRequest(http.MethodPost, "/api/diagnosis", strings.NewReader(tc.input)))
		if w.Code != tc.status || !strings.Contains(w.Body.String(), tc.want) {
			t.Errorf("%s: got %d %s", tc.input, w.Code, w.Body.String())
		}
	}
}
