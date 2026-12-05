# ⚔️ 주닝기사 룰렛 · KNIGHT ROULETTE

룰렛으로 칸을 돌려 콤보를 쌓고, 붉은 달의 성채에서 흑염의 드래곤을 잡는 룰렛 콤보 RPG.

- 8~12칸 커스텀 룰렛 · 19종 칩 · 8종 유물
- 배수 중첩 · 콤보 · 독/화상/보호막 · 양옆 폭탄
- 라운드 클리어 후 산타 소녀 상점에서 칩과 유물 구매
- 모바일 세로 화면 / PC 가로 화면 대응 (Canvas 2D + 생성 일러스트)

## 플레이

https://kjrhkrwns99-cmd.github.io/roulette-knight/

## 구조

```
index.html          게임 전체 (엔진 + UI + 일러스트 연출)
assets/bg_arena.png      붉은 달의 성채 아레나 배경
assets/hero_knight.png   주닝기사
assets/boss_slime.png    어둠의 킹 슬라임 (1R)
assets/boss_gargoyle.png 가고일 계열 (2~4R)
assets/boss_dragon.png   흑염의 드래곤 (5R)
assets/npc_santa.png     상점 NPC 산타 소녀
```

## Codex 개발 스킬

Codex에서 이 저장소를 연 뒤 아래 이름을 입력해 필요한 스킬을 불러올 수 있습니다. 목록이 갱신되지 않으면 새 세션에서 저장소를 다시 열어보세요. [Codex 스킬 안내](https://learn.chatgpt.com/docs/build-skills)

| 스킬 | 용도 |
| --- | --- |
| [`$rk-caveman`](.agents/skills/rk-caveman/SKILL.md) | 작업 결과를 짧고 정확한 존댓말로 정리 |
| [`$rk-unslop`](.agents/skills/rk-unslop/SKILL.md) | 기존 룰렛 화면에서 시선을 뺏는 요소와 과한 장식 정리 |
| [`$rk-humanizer`](.agents/skills/rk-humanizer/SKILL.md) | 게임 안내, 상점 문구, 전투 메시지를 자연스럽게 다듬기 |
| [`$rk-ui-ux-pro-max`](.agents/skills/rk-ui-ux-pro-max/SKILL.md) | 색, 글꼴, 모바일 조작, 화면 접근성 점검 |
| [`$rk-player-feedback`](.agents/skills/rk-player-feedback/SKILL.md) | 받은 의견이나 요청받은 공개 반응을 개선 우선순위로 정리 |

영상에서 소개된 다섯 가지 용도를 룰렛 개발에 맞춰 작성한 저장소 전용 스킬입니다. 외부 패키지 설치나 게임 코드 변경, 자동 게시·모니터링은 포함하지 않습니다.
