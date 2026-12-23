# 작업 흐름

파란색은 사람이 하는 일, 주황색은 클로드가 하는 일입니다.

```mermaid
flowchart TD
    issue["사람: 이슈 작성"]
    fix["클로드: 수정"]
    test{"클로드: 테스트<br/>npm test"}
    pr["클로드: 풀 리퀘스트"]
    merge["사람: 확인하고 합치기"]

    issue --> fix
    fix --> test
    test -->|실패| fix
    test -->|통과| pr
    pr --> merge

    classDef human fill:#dbeafe,stroke:#1d4ed8,color:#111827
    classDef claude fill:#ffedd5,stroke:#c2410c,color:#111827
    class issue,merge human
    class fix,test,pr claude
```

강좌 자료의 원본은 courses.js
