"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Question = { id: string; topic: string; prompt: string; choices: string[] };
type Result = { correct: boolean; correctIndex: number; explanation: string; exercise: string };
type Confidence = "explain" | "unsure" | "guess";
const confidenceOptions: {value:Confidence; label:string}[] = [
  {value:"explain",label:"理由まで説明できる"},
  {value:"unsure",label:"少し不安がある"},
  {value:"guess",label:"推測で選んだ"}
];

export default function Home() {
  const [questions,setQuestions] = useState<Question[]>([]);
  const [index,setIndex] = useState(0);
  const [answer,setAnswer] = useState<number|null>(null);
  const [confidence,setConfidence] = useState<Confidence|null>(null);
  const [result,setResult] = useState<Result|null>(null);
  const [history,setHistory] = useState<{topic:string; result:Result; confidence:Confidence}[]>([]);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/diagnosis",{signal:controller.signal})
      .then(async r => {
        if(!r.ok) throw Error("load");
        const data:Question[] = await r.json();
        setQuestions(data);setLoaded(true);
      })
      .catch(() => { if (!controller.signal.aborted) setError("問題を取得できませんでした。再読み込みしてください。"); });
    return () => controller.abort();
  }, []);
  const question=questions[index];
  async function submit() {
    if(!question || answer===null || confidence===null || pending || result) return;
    setPending(true);setError("");
    try {
      const r=await fetch("/api/diagnosis",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:question.id,answer})});
      if(!r.ok) throw Error("grade");
      const data:Result=await r.json();
      setResult(data);
      setHistory(prev=>[...prev,{topic:question.topic,result:data,confidence}]);
    } catch { setError("採点できませんでした。もう一度お試しください。"); }
    finally { setPending(false); }
  }
  function next() {setIndex(i=>i+1);setAnswer(null);setConfidence(null);setResult(null);}
  const complete=loaded&&questions.length>0&&index>=questions.length;
  return <main>
    <header><p className="eyebrow">UTAKATA / LEARNING LAB</p><h1>知識を、使える力に。</h1><p>わかったつもりを見つけ、実装を通して確かな理解へ。</p></header>
    {error&&<p role="alert">{error}</p>}
    {!loaded&&!error&&<p role="status">読み込み中…</p>}
    {question&&<Card className="diagnosis-card" role="region" aria-label="学習診断">
      <p className="eyebrow">{question.topic} ／ {index+1} of {questions.length}</p>
      <progress aria-label="診断の進捗" value={index} max={questions.length}/>
      <form onSubmit={e=>{e.preventDefault();void submit()}}>
        <fieldset disabled={pending||result!==null}><legend>{question.prompt}</legend>
          {question.choices.map((choice,i)=><label className="option" key={i}><input type="radio" name="answer" checked={answer===i} onChange={()=>setAnswer(i)}/>{choice}</label>)}
        </fieldset>
        <fieldset disabled={pending||result!==null}><legend className="small">どれくらい自信がありますか？</legend>
          {confidenceOptions.map(c=><label className="option" key={c.value}><input type="radio" name="confidence" checked={confidence===c.value} onChange={()=>setConfidence(c.value)}/>{c.label}</label>)}
        </fieldset>
        {!result&&<Button size="lg" className="min-h-11" type="submit" disabled={answer===null||confidence===null||pending}>{pending?"採点中…":"答え合わせ"}</Button>}
      </form>
      {result&&<div className="feedback" aria-live="polite"><h2>{result.correct?"正解です":"ここを学び直そう"}</h2><p>正解：{question.choices[result.correctIndex]}</p><p>{result.explanation}</p><h3>Goで実践する</h3><p>{result.exercise}</p><Button type="button" size="lg" className="min-h-11" onClick={next}>次へ</Button></div>}
    </Card>}
    {complete&&<Card className="diagnosis-card" role="region" aria-label="診断結果"><h2>診断結果</h2><p>{history.filter(h=>h.result.correct).length} / {questions.length} 正解</p><h3>復習候補</h3>{history.filter(h=>!h.result.correct||h.confidence!=="explain").length===0?<p>今回はすべて自信を持って正解しました。実践課題で理解を確かめましょう。</p>:history.filter(h=>!h.result.correct||h.confidence!=="explain").map(h=><article key={h.topic}><h4>{h.topic}</h4><p>{h.result.exercise}</p></article>)}<Button type="button" size="lg" className="min-h-11" onClick={()=>{setIndex(0);setAnswer(null);setConfidence(null);setResult(null);setHistory([]);setError("");}}>もう一度診断する</Button></Card>}
    <footer>実験版・学習記録はこの画面内のみ。問題はオリジナルです。</footer>
  </main>;
}
