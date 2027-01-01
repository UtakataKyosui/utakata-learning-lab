package route

import (
	"encoding/json"
	"io"
	"net/http"

	"github.com/UtakataKyosui/utakata-learning-lab/internal/diagnosis"
)

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func GET(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, diagnosis.Questions())
}

func POST(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ID     string `json:"id"`
		Answer *int   `json:"answer"`
	}
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096))
	d.DisallowUnknownFields()
	if err := d.Decode(&body); err != nil || body.Answer == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_answer"})
		return
	}
	if err := d.Decode(&struct{}{}); err != io.EOF {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_answer"})
		return
	}
	result, ok := diagnosis.Grade(body.ID, *body.Answer)
	if !ok {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_answer"})
		return
	}
	writeJSON(w, http.StatusOK, result)
}
