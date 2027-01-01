import ael
import ael.ref as ref
import ael.impl as impl

diagnose = ael.Requirement("diagnose") {
    title = "Knowledge diagnostic"
    statement = "Learners answer a question and receive an explanation and a practical follow-up exercise."
}
ui = ael.Component("ui") {
    title = "Learning interface"
    statement = "The interface displays questions, captures answers and confidence, and presents feedback from the HTTP API."
    runtime = "nextjs"
    uses = [ael.Use(ref.component("http")) {purpose = "Load questions and submit answers over HTTP."}]
}
http = ael.Component("http") {
    title = "Go HTTP boundary"
    statement = "The Go Route Handler validates untrusted request data and translates domain results into HTTP responses."
    runtime = "go"
    uses = [ref.component("diagnosis")]
    satisfies = [ref.requirement("diagnose")]
}
domain = ael.Component("diagnosis") {
    title = "Diagnostic domain"
    statement = "The diagnostic domain owns question data and assesses answers without depending on HTTP or UI frameworks."
    forbids = [ref.component("http"), ref.component("ui")]
    satisfies = [ref.requirement("diagnose")]
}
ui_binding = impl.Bind(ref.component("ui")) {
    owns = [impl.glob("app/*.tsx"), impl.glob("app/*.css"), impl.glob("components/ui/*.tsx"), impl.glob("lib/utils.ts")]
}
http_binding = impl.Bind(ref.component("http")) {
    owns = [impl.glob("app/api/diagnosis/*.go")]
}
domain_binding = impl.Bind(ref.component("diagnosis")) {
    owns = [impl.glob("internal/diagnosis/*.go")]
}
requirement_checks = impl.Bind(ref.requirement("diagnose")) {
    verified_by = [impl.file("app/api/diagnosis/route_test.go")]
}
