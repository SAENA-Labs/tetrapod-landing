# POGL 공개 페이지 관찰 기록

[POGL 소개 페이지](https://about.pogl.com/)에서 화면에 보이는 메뉴와 푸터 링크를 따라갔다. 캠페인 추적 매개변수는 제외했다. [공식 REA의 일회용 실행 방식](https://github.com/morluto/rea/blob/2286b7ebaf98b7957ee419cea3388992e57bf6fc/docs/getting-started/installation.md#one-off-cli-use)으로 프로젝트 외부에 둔 rea-agents 7.1.0을 사용했다. 임시 Chrome에 연결한 REA 명령은 list-browser-targets와 capture-web-screenshot 두 가지다. 소개 사이트와 본 사이트를 각각 해당 출처로 한정했다. 아래 ID는 REA가 반환한 PNG의 SHA-256을 대조한 뒤 기록한 증거 ID의 앞부분이다. 화면 파일은 저장소에 포함하지 않았다.

| 공개 화면 | 1280 × 800 | 390 × 844 | 직접 관찰한 배치 |
| --- | --- | --- | --- |
| [Research](https://about.pogl.com/research) | ev_be7f2d0e4947 | ev_eaad8b4c3d60 | 왼쪽 큰 제목 아래 설명과 두 가지 행동을 나란히 두고, 그 아래 넓은 이미지를 둔다. |
| [Blog](https://about.pogl.com/blog) | ev_c647e94a923d | ev_6197f7607c5f | 둥근 주제 선택 버튼 뒤에 이미지와 기사가 이어진다. 좁은 화면에서는 사진 아래에 제목이 온다. |
| [Careers](https://about.pogl.com/careers) | ev_789086d4a7f9 | ev_31d2bf16f1b2 | 짧은 소개와 단일 버튼, 넓은 삽화가 첫 구역을 이룬다. |
| [Status](https://pogl.com/status) | ev_39713be0183d | ev_1f337cf291f8 | 가운데로 좁힌 지면에 요약, 행별 기록, 기간 표시가 이어진다. 작은 화면에서는 기간과 상단 탐색 형태가 달라진다. |
| [Trust & Safety](https://about.pogl.com/safety) | ev_65eb1ff5c800 | ev_8e925ac5b1a2 | 소개 옆의 삽화가 작은 화면에서 아래로 내려온다. 가로 주제 메뉴 다음에 설명과 상세 항목이 이어진다. |
| [Terms](https://pogl.com/terms) | ev_2491040d6f34 | ev_255dd4454509 | 돌아가기, 제목, 요약, 문서 정보 다음에 2열 목차가 온다. 모바일에서는 1열이다. |
| [Privacy](https://pogl.com/privacy) | ev_168a12d14a49 | ev_1bcda3b3bda4 | 긴 목차가 짧은 소개 아래에 있고, 가는 구분선이 영역을 나눈다. |
| [Guidelines](https://pogl.com/community-guidelines) | ev_67c9f925400d | ev_8eb61a50a368 | 짧은 목차 바로 아래에 번호를 붙인 본문이 이어진다. |

모바일 관찰은 Chrome에서 뷰포트 너비를 바꾸어 얻은 표본이다. 실제 기기의 터치 동작, 정확한 분기점과 전환 시간은 측정하지 않았다. TETRAPOD의 색, 그래픽, 문서 내용과 장치 진단은 이 프로젝트를 위해 구성했다. 운영 기록은 가져오지 않았다.

## 공개 전 확인할 내용

운영자가 실제 호스팅 업체와 접속 기록 보유 기간, 파기 방법, 처리 위탁 및 국외 이전 여부, 개인정보 담당자 연락처와 시행일을 확인한 뒤 정책에 반영한다. 현재 우편 주소는 회사의 사무실 주소다. 별도 담당자를 지정하거나 운영 SLA를 설정하지 않았다. 이용약관 적용 범위와 국내 제공 시 한국어본도 검토한다.

작성 시 [개인정보 보호법 제30조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1006185717), [약관의 규제에 관한 법률 제3조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029708921), [미국 FTC 개인정보 보호 지침](https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business)을 참조했다. 이 기록은 법률 검토나 준법 확인을 대신하지 않는다.
