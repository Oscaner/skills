---
title: 'kairos 自己拥有文档写作纪律（P49 实施计划）'
doc-type: plan
date: 2026-12-01
slug: 2026-12-01-engine-doc-tooling-p49
base: develop
---

## Constraints

- 规格是唯一设计来源：`docs/kairos/specs/2026-12-01-engine-doc-tooling-p49-design.md`。本计划只给落点与步序，不复述设计理由
- **不新增任何门**（D102）：四条纪律的机械面只有既有三条臂（id 数组 · `QUESTION_TITLES` · 义务块双向等长），它们判集合不判答案；「正文零复述」没有机械面
- **`cdd-docs-review` 只动指路清单与五处计数读数**：三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面逐字不动（diff 为空是验收）
- **不改其它相位的存量文档**：本程序里除本相位之外的既有 spec / plan / overall 既不被判也不回填；`## Rejected approaches` 只对**新写**的文档生效。**本相位自己的 spec 与 plan 不在这一条的射程内**——相位重开时它们就是需求要落进去的那两份文档，面域与落成形态见 D109
- **语言政策**：`packages/kairos/skills/**` 与 `SELF_REVIEW_OBLIGATIONS` 的 `body` 为英文；`docs/kairos/**` 用中文
- **提交纪律**：每个任务独立成提交；`pnpm run validate` 是最终门，中间态不要求全绿——技能面与引擎面的红点正是本相位的工作
- 引擎命令走本地源码 `node packages/cdd-engine/src/bin.ts`，不是 `npx …@latest`

### Task 1: 引擎的声明面 —— 注册表 8 → 12、第四个 presence 值、三类骨架的 `## Rejected approaches`

#### Objective
两件同属「引擎对文档形状的声明」的事一次落：注册表长到十二行并把它名下三个读者改准；`Presence` 增第四值 `recommended`，使「骨架发出来让人看见」与「判据不强制」可以并存，并让三类文档的骨架各发一节 `## Rejected approaches`。

#### Files
packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/docs/identity/types.ts · packages/cdd-engine/src/docs/identity/project.ts · packages/cdd-engine/src/docs/identity/registry.ts · packages/cdd-engine/src/docs/skeleton/assembler.ts · packages/cdd-engine/src/docs/identity/__tests__/ · packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts · packages/cdd-engine/src/docs/judging/__tests__/ · packages/kairos/tests/skill-anatomy.test.ts · packages/kairos/tests/self-review-obligations.test.ts · packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/README.md · packages/kairos/README.zh-CN.md

#### Consumes
`SELF_REVIEW_OBLIGATIONS` 的既有八行 · `Presence` 的三值闭集 · `Projector#projectDocSkeleton` 的发射谓词 · 三类文档在 `registry.ts` 的节序列 · `SkeletonAssembler` 的逐类节序

#### Produces
- 十二行注册表：新 id 为 `alternatives-before-design` · `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence`，`question` 取规格 §2.1 第一栏、`body` 取第二栏英文原文
- `Presence = "required" | "optional" | "conditional" | "recommended"`；`#projectDocSkeleton` 的谓词为「`required` 或 `recommended` 才发」
- `registry.ts` 的 `overall` / `phase-spec` / `single-spec` 各一节 `## Rejected approaches`（`presence: "recommended"`，位置按规格 §3.2 的邻居表：`overall` 在 `## Boundary rules` 与 `## Constraints` 之间 · `phase-spec` 在 `## Design` 与 `## Constraints` 之间 · `single-spec` 在 `## Acceptance` 与 `## Constraints` 之间）；`plan` 不加
- `DOC_FACES` 三类各一行面行 `{ anchor: "## Rejected approaches", face: "decision" }` —— 角色**必须选**，选定 `decision`：§3.2 把被否方案算作设计材料，而 `ProseFace.judge` 只走 `decision` 面，选 `record` 等于把这节的散文整段挡在形判之外（`registration` 同理不对）；不写这一行，`FaceMap.gaps()` 当场报出三个锚，`ProseFace.gaps` 再把它变成 `line-coordinate`——那是 `severity: "block"` 的行，于是作者**填了**该节的文档反而被 `doc-contract` 拒收
- `SkeletonAssembler` 的逐类节序按同一位置插入该节，体为一行 `:::fill`；它与上两条**同一步落**——`#assertConsumed` 只按「`home !== "frontmatter"` 且未在发出集合里」判，`presence` 不在它的过滤里，所以未发出的 `recommended` 槽与 `required` 槽一样抛错
- `packages/kairos/tests/skill-anatomy.test.ts` 的 id 相等臂十二项；`self-review-obligations.test.ts` 的 `QUESTION_TITLES` 十二项，三条断言名不再声明个数
- `packages/kairos/skills/cdd-docs-review/SKILL.md` 的义务指路清单十二条（**指路，不是正文**），加五处计数读数**删数，不改数**：`description:` 行 · **Dispatch round** 段 · **Author-side self-check** 段 · **The self-check obligations** 段首 · invariant I1 一句；三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面逐字不动
- `packages/kairos/README.md` 与 `README.zh-CN.md` 的 `cdd-docs-review` 表行同样不带个数（`the eight self-check obligation ids` / `八条自检义务 id` 两处删掉数字）：注册表长到十二之后，这一行是那个数字消费者最先读到的第二处

#### Steps
- 按规格 §2.1 逐行写入四条新行 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` **此时必红**，其 `toEqual` 的失败信息把注册表的十二个 id 逐个印出、四个新 id 在其中（这条臂住在 `packages/kairos/tests/skill-anatomy.test.ts` 的 id 相等读里；引擎的 `src/docs/identity` 切片全场不提 `SELF_REVIEW_OBLIGATIONS`，跑它绿了也不证明注册表被验过）
- 把 `skill-anatomy.test.ts` 的 id 数组期待改成十二项（顺序同注册表）· `QUESTION_TITLES` 补到十二项（文案逐字取 `question`）· 三条断言名去个数 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿，加 `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts -t "the pinned title list is the register's"` 绿（只挑 `QUESTION_TITLES` 相等臂），且 `grep -c eight packages/kairos/tests/self-review-obligations.test.ts` 为 0。**同一文件里 `P48 — the registered ids …` 那一组此刻必红**（注册表十二项、义务块仍八条），它归本任务「指路清单补四条 id」那一步交付——所以这一步不读整文件，也不把它的红当成本步失败
- `Presence` 加第四值，`#projectDocSkeleton` 谓词收成「`required` 或 `recommended`」—— checkable: `tsc --noEmit` 绿；`conditional` 的槽仍不被发出（成对臂在 `skeleton/__tests__`）
- 把新槽名与一个合法值写进 `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts` 的 `FILLS` —— 它与 `SINGLE_SPEC_BODY` 是同一类手抄表：`FILLS` 不认识一个槽名，`fillSlots` 就填不到它，那条 roundtrip 臂的 `expect(filledOf(skeleton)).not.toContain(":::fill")` 当场红 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿；这一步必须紧挨「三步一步落」那步落地（`:::fill` 尚未发出时这条表项不被使用、臂照旧绿，发射一旦落地，少了它的臂立刻红，而该红要到任务最后一步的 `src/docs` 才被看见）
- **三步一步落**：`SkeletonAssembler` 的逐类节序发出该节（体为一行 `:::fill`），`registry.ts` 三类按邻居表插入该节（`plan` 不加），`DOC_FACES` 三类各补一行面行，且 `identity/__tests__` 的 `SINGLE_SPEC_BODY` 同步补上该节（不补则它那条「解析出的标题集 == 声明的 `## ` 集」臂当场红）—— checkable: `node packages/cdd-engine/src/bin.ts schema get phase-spec --output skeleton /tmp/p.md` 后 `/tmp/p.md` 含 `## Rejected approaches` 与紧随的一行 `:::fill`，三类骨架的节序读出该节在指定邻居之间、`plan` 的骨架不含它，`FaceMap.gaps()` 答案为空，`pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿。先登记再教 assembler 发它的两步序**不允许**：`compose()` 在 `#assertConsumed` 处抛，每一步骨架读取都抛，连本步自己的读取也跑不了
- 成对臂，两面各一对，**判据面只取树上可表达的那两条**：判据面——一份保留并填了该节的 `phase-spec` 夹具判干净；反臂是把该行从声明里挖掉后 `FaceMap.gaps({ ...DOC_FACES, "phase-spec": 去掉该行的集合 })` 报出该锚。**「挖掉面行的同一份夹具被拒收」不是一条臂**：`gaps(declaration)` 是唯一带参的入口，判据走 `ProseWalk` → `FaceMap.roleOf`，答案取自模块级 `DOC_FACES` 派生一次的 `FaceMap.ROWS`，而 `Documents#judge` 与 `Judge` 都不接受面声明（`Judge` 自己 `new Projector(declaredRegistries)`），所以那份夹具没有注入点；「未映射的 `## ` 标题 ⇒ `line-coordinate`」这条通用臂已经证过该后果，本步不重证。存在面——整节删掉 ⇒ `cdd review` 对同一文档零拒绝，删掉一个 `required` 节 ⇒ 仍红 —— checkable: 上述几臂在 `pnpm -C packages/cdd-engine exec vitest run src/docs/judging src/docs/identity` 上绿
- 指路清单补四条 id —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` **整文件**绿（`P48 — the registered ids …` 那一组的缺失/长度双向等长臂在此转绿；注册表与它最后一个读者到这一步才对齐，这也是本任务持有该读者的理由）
- 五处计数读数删数，不改数 —— 那个集合的身份住在注册表与紧跟每处的那份指路清单里，散文里的数字是它的第二处（与 kairos README 两语表行同一条读法）—— checkable: `grep -cE '\b(eight|twelve)\b' packages/kairos/skills/cdd-docs-review/SKILL.md` 为 0，且指路清单仍是十二条（`grep -c '^- `' packages/kairos/skills/cdd-docs-review/SKILL.md` 为 12）——**成对两向**：把 `twelve` 写回任一处 ⇒ 第一条臂红；删掉清单里的 id 去凑数 ⇒ 第二条臂红
- kairos README 两语的 `cdd-docs-review` 表行**删数，不改数**：`packages/kairos/README.md` 的 `the eight self-check obligation ids` 与 `README.zh-CN.md` 的 `八条自检义务 id` 各改成不带个数的说法（与上一步同一读法，`count-is-not-identity` 在本相位自己身上适用一次：那个集合的身份住在注册表与义务指路清单，表行里的数字是它的第二处）—— checkable: `grep -c eight packages/kairos/README.md` 与 `grep -c 八条 packages/kairos/README.zh-CN.md` 各为 0，两语该行同形（`cdd-docs-review` 行仍写出三面判据与失败形态目录）
- 复核该文件未动面 —— checkable: `git diff` 的 hunk 只落在指路清单与那五处，三面判据与失败目录的字节 diff 为空
- 跑 docs 四切片 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs` 绿

#### Acceptance
十二行在册 · 两条相等臂（`id` 数组 · `QUESTION_TITLES`）在注册表步同批绿，义务块的双向等长臂在指路清单步绿——三臂都在本任务内，交付者就是本任务，没有一条声称在它自己交付之前 · `## Rejected approaches` 三类各一行 `DOC_FACES` 面行且角色是 `decision`，`FaceMap.gaps()` 为空 · `recommended` 在闭集且三类骨架发出该节（`plan` 不发）· `presence` 判据零改动即放过它 · 填了该节的文档零拒绝，整节删掉也零拒绝（成对：删一个 `required` 节仍红；把面行从声明里挖掉 ⇒ `gaps(doctored)` 报出该锚（「同一份夹具被拒收」没有注入点，该后果由未映射标题那条通用臂承载）；临时删一行注册表 ⇒ 两条相等臂同时红） · 义务指路清单十二条与注册表双向等长，五处读数不带个数（`eight` / `twelve` 各零命中，指路清单仍十二条），kairos README 两语技能表行同批不带个数（`eight` / 「八条」各零命中），判据面与失败目录字节零变化

#### DependsOn
none

### Task 2: 引用键、安装坐标与派发前可解析

#### Objective
superpowers 从引用键与安装契约里整块退场、`mattpocock-skills:pr` 入册；派发前多一个 `skill-ref` 站点，解析不到的键走 `refused:` 而不是静默派发；站点计数的散文不再写个数。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/env/process/__tests__/process.test.ts · packages/cdd-engine/src/env/provision/plugins.ts · packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/run/gate/refusal.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/next.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/bin.ts · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/tests/skill-surface-consistency.test.ts

#### Consumes
`REF_KEYS` 的键集 · `PreFlightGateName` 的闭集与 `PRE_FLIGHT_GATE_NAMES` · `ProvisionStep` 的安装登记 · `RouteRenderer#rowWord` 的穷尽读 · `rowsOf` 的逐面行集

#### Produces
- `REF_KEYS`：superpowers 三键不在，`mattpocock-skills:pr` 在册
- `env/provision/plugins.ts`：superpowers 条目整块删除（不是注释掉）
- `PreFlightGateName` 的新成员 `skill-ref`，其词由 `Words#refusalRow` 给出
- `skill-ref` 的拒绝句是一条**词表句，不是 `reads.ts` 里的字面**（那份文件自己写着 injected so this file spells no sentence）：`RefusalWords` 增一格模板（点名解析不到的引用键）· `run/advance/reads.ts#StationWording` 增对应格子 · `packages/cdd-engine/src/bin.ts#Boot#wordingOf`（`StationWording` 唯一的构造点，它消费 `Words#refusalWords()`）多填一行——三处一链：缺 `StationWording` 的格子或 `Boot#wordingOf` 里那一行，`tsc` 当场红在 `bin.ts` 上。站点的 `detail` 取这条词表句；`RefusalWords.stations` 与 `RouteRenderer#rowWord` 只给站点的**名字**，穷尽读那条论证罩的是名字，不是这句结论
- 一个「引用键 → 安装项」的解析面，粒度钉死为**命名空间 → 安装行**：`REF_KEYS` 的键按 `:` 前的命名空间段归属 `PLUGINS` 的一行（`PluginRow` 只有 `name` · `tier` 与两条宿主命令形状，没有逐技能清单），解析不到 ⇒ `refused: skill-ref`。**不在引擎里造第二份 `REF_KEYS` 明细表**——同一事实写出两个家，就是本相位自己在删的那种漂移
- 那份待解析的键集是 `run/advance/reads.ts#AdvanceReadsOptions` 的一个**读函数** `refKeys`（与 `host` · `planText` · `baseBranch` 同形）：站点判定的输入由步骤注入、`bin.ts` 交出 `REF_KEYS`，于是「一个键没有安装行」在测试里可以真到达，而不必改模块常量（两个模块常量今天一致，不注入就没有任何臂走进 `replace("{keys}", …)` 那一支）
- 站点计数的散文不再出现个数：`the four (pre-)dispatch stations` 一族 · 逐面行数 · `run/gate/refusal.ts#RefusalFacts.station` 注释里的行集个数（**删数，不改数**——那个集合的身份住在 `preflight.ts#PreFlightGateName` 与它的运行时伴生 `PRE_FLIGHT_GATE_NAMES`，散文里的数字是它的第二个家）
- `cdd-dev` 的名册补上 `skill-ref`：`CDD_BLOCKED_GATES` 在随包散文里的**唯一**读者就是那份指令文档（`grep -rl dispatch-input packages/kairos/skills` 只答这一个文件），它逐行点名该通道的面，本相位给集合加行却没有派活给它。名册与 `surface/index.ts#CDD_BLOCKED_GATES` 判**集合相等**，由 `packages/kairos/tests/skill-surface-consistency.test.ts` 的一条派生臂承担——引擎持集合、指令文档逐行读它，是一条可派生的一致性；两个裸动词行（`graph` · `plan-ledger`）留在名册外也由同一条臂的反向判住

#### Steps
- `REF_KEYS` 删三键、加 `mattpocock-skills:pr`，同一步落下那条 pin 臂 —— checkable 两半：`grep -c "superpowers:" packages/cdd-engine/src/env/process/host.ts` 为 0 且该常量含 `mattpocock-skills:pr`；`packages/cdd-engine/src/env/process/__tests__/process.test.ts` 的 ref 臂断言 `expect(REF_KEYS).toContain("mattpocock-skills:pr")`（与 `DISPATCH` 那几个引用键同形，判的是名册成员），它今天绿，成对红是把该键从 `REF_KEYS` 移走 —— `packages/cdd-engine/src/env/provision/__tests__/provision.test.ts` 的解析臂循环 `REF_KEYS` 自己，退役与 pin 会一起走、那条臂红不了
- `plugins.ts` 的 superpowers 条目整块删除 —— checkable: `grep -c superpowers packages/cdd-engine/src/env/provision/plugins.ts` 为 0
- `skill-ref` 以**站点行**入册（规格 §6.3 的「与既有的 `no-host` · `carrier` · `dispatch-input` · `artifact` 同形」只容这一读法）：`run/gate/preflight.ts#RowStation` 联合与 `ROW_STATIONS` 各加一项，`surface/words/words.ts#RefusalWords.stations` 给它一个词，`surface/render/route.ts#RouteRenderer#rowWord` 的穷尽读跟上，`RefusalWords` 的拒绝句模板与 `StationWording` 的格子、`Boot#wordingOf` 的填充三处同批接上（`run/advance/reads.ts#stationsOf` 的 `detail` 只能取自 `StationWording`）；它**不**走 `PreFlightReason`，也**不**以结构行身份拒绝 —— checkable: `pnpm -C packages/cdd-engine exec tsc --noEmit` 绿，`PreFlight.isStation("skill-ref")` 为 true、`PRE_FLIGHT_GATE_NAMES` 含它，且一条臂断言缺安装项时的拒绝报文含词表那句与解析不到的键（不只是 `skill-ref` 这个站点名）（成对：走结构行读法 ⇒ 它落在逐段串行的结构遍里、不随站点一次判定，而这条读法红）
- `rowsOf` 的逐面行集把 `skill-ref` 放进去 —— checkable（机制臂，锁住的树上也能读）: `PreFlight.rowsOf("plan", { graph: true })` 含 `skill-ref`、`PRE_FLIGHT_GATE_NAMES` 含它，且 `run/gate/__tests__/gate.test.ts` 里一条臂断言 `vet` 的 `checked:` 行集带着它。**`--dry-run` 的 `checked:` 面不是闭环臂**，它是空闲树上的冒烟、由编排者在轮外跑：`PRE_FLIGHT_GATE_NAMES` 是 `STRUCTURE_ROWS` 接 `ROW_STATIONS`，`tree-clean` 与 `in-flight` 排在站点之前，`vet` 在第一条拒绝处就返回——持锁的一轮永远停在自己那把锁上，站点行根本印不出来
- 解析面：键按命名空间归属安装行，解析不到 ⇒ `refused: skill-ref` 的 verdict —— checkable: 把任意一个 `superpowers:*` 键临时加回 `REF_KEYS`，派发被 `refused: skill-ref` 拒且报文含词表那句（点名解析不到的键），恢复后绿。这条反臂同时证明退场的三个键真的不可解析。注入臂落在 `run/advance/__tests__/reads.test.ts`（`refKeys` 注入一个无安装项的键）：结论句必须等于词表模板填入该键、字面 `{keys}` 零命中、且不等于模板原样；成对臂是默认键集全可解析时站点行不出现。**`kairos:no-such-skill` 不算反臂**：按命名空间读法它落到 `kairos` 行，派发照走、臂绿着，而「这条检查能红」正是本相位对外的中心主张
- 删站点计数的散文（那一族说法与逐面行数）——**三条臂并存，全部为零才算过，一条都不许替换另一条**：① 族级普查 `grep -rni "the four.*station" packages/cdd-engine/src` 无输出（这是把规格那条臂**加宽**，不是换掉它：规格写的是小写读，`The four stations …` 那些句子只在忽略大小写时被看见，本计划带更强的那一条）；② 闭集枚举的逐条字面零命中；③ `grep -rn "plan dispatch nine" packages/cdd-engine/src` 无输出。**族由 ① 与 ② 的并集量出，没有一条臂单独量出它**：① 只看得见主干 `the four … station`，它在本步列出的每一条字面上都答零；② 收的正是主干看不见的那些句子——它们说的是 `all four` / `four rows` / `four yields` 与集合计数，而 `#stations` 的两块内联注释（判 `row` 与 `ROW_STATIONS` 首项那处、以及判 `ctx.rows` 为空那处）整段不含 `station` 这个 token；只报 ① 为零，等于拿一张不含续句的表认证族已清零——实测正有几处幸存者活在这条缝里，只报 ② 为零则把主干留在树上。维护面写死在这里：**树上出现新的幸存者 ⇒ ② 同批加一行**，② 不因某次全零而冻结。② 的条目：`then all four YIELD, one reading each` · `With no input face all four stand down` · `The four rows were judged together by the first station` · `A face with NO input face stands the four rows down ENTIRELY` · `Rendering four yields would report a judgment the tree never made` · `then all four yield and judge nothing`（均在 `run/gate/preflight.ts`）· `All four answer the`（`run/advance/reads.ts`：这句话在源码里折成两行，锚取行内可见的那半片段，另半句由同一次编辑一并消失——拿整句去 grep，改动前后都答零，那样的臂永远不红）· `so the four rows judge nothing and stand down`（`run/advance/reads.ts`，主干的续句）· `stands all four stations down`（`run/gate/__tests__/gate.test.ts` 两行命中：文件头与一条测试标题，测试面的说法一并删）· `row set (nine values)`（`run/gate/refusal.ts#RefusalFacts.station` 的注释，删数见下一步）。同行 `four … station` 的说法随这几句一并删掉 —— checkable: ①②③ 三条臂各自为零，且 `PRE_FLIGHT_GATE_NAMES` 的成员枚举仍完整
- `run/gate/refusal.ts#RefusalFacts.station` 的注释**删掉行集个数，不改写成一个新数**：那个集合的身份住在 `preflight.ts#PreFlightGateName` 与 `PRE_FLIGHT_GATE_NAMES`，注释里的数字是它的第二个家，`skill-ref` 一入册它就旧了 —— checkable: `grep -c 'nine values' packages/cdd-engine/src/run/gate/refusal.ts` 为 0，且该注释仍点名集合（`PreFlightGateName`），`PRE_FLIGHT_GATE_NAMES` 的成员枚举完整（这是本相位在自己身上适用 `count-is-not-identity`：删数，不改数）
- **一次真派发（探针，不是 review 轮）**：以 `/skill:cdd-docs-review` 派发一次，问「同一事实的第二处是哪几类」—— checkable: 孩子的回答同时含 `bilingual README pair` 与 `doc comment`；`--dry-run` 不算（它从不派发子进程）
- 跑引擎套件 —— checkable: `pnpm -C packages/cdd-engine exec vitest run` 绿
- `cdd-dev` 的名册补上 `skill-ref` 并配派生臂 —— checkable: `grep -c 'skill-ref' packages/kairos/skills/cdd-dev/SKILL.md` 为 1，且 `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 绿；成对两向：把那行名册里的 `skill-ref` 删掉 ⇒ 红，把裸动词行 `graph` 加进名册 ⇒ 也红（集合相等，不是包含）

#### Acceptance
三键零残座 · `mattpocock-skills:pr` 在册且由 `env/process/__tests__/process.test.ts` 的 ref 臂钉住（`expect(REF_KEYS).toContain("mattpocock-skills:pr")`，成对：移出 `REF_KEYS` ⇒ 红；`provision.test.ts` 的解析臂循环 `REF_KEYS` 自己，退役与 pin 会一起走、红不了） · 解析粒度是命名空间 → 安装行，引擎里没有第二份 `REF_KEYS` 明细 · `skill-ref` 是闭集成员且可红（临时把 `superpowers:*` 键加回 `REF_KEYS` ⇒ 拒；`kairos:no-such-skill` 不算反臂——按命名空间它落到 `kairos` 行）· `skill-ref` 是 `ROW_STATIONS` 成员而非结构行（`PreFlight.isStation` 为真，随其余站点一次判定）· `skill-ref` 的拒绝句只有一个家（词表模板），`StationWording` 与 `Boot#wordingOf` 同批接上，缺安装项时报文含该句与解析不到的键（键集由 `refKeys` 读函数注入，两个方向各有臂：注入一个无安装项的键 ⇒ 该行出、句子被填、`{keys}` 零命中；默认键集全可解析 ⇒ 该行不出） · 闭环静态臂是 `PRE_FLIGHT_GATE_NAMES` 的成员读（锁住的树上也能读），`--dry-run` 的 `checked:` 面只在空闲树上冒烟 · 计数散文的三条臂并存且各自零命中：主干 grep（`grep -rni "the four.*station"`，大小写不敏感）· 闭集字面逐条（不用正则近似）· `plan dispatch nine`——**族由前两条的并集量出**（主干在每条字面上答零，字面表不收主干，上一轮评审量出的幸存者正是这样漏掉的），`run/gate/refusal.ts#RefusalFacts.station` 的行集个数删而不改写，而 `PRE_FLIGHT_GATE_NAMES` 的成员枚举仍完整 · 探针派发的回答含两个正文独有 token · `cdd-dev` 的 `CDD_BLOCKED_GATES` 名册与引擎的通道行集**集合相等**（派生臂先排序再比，顺序不判；成对两向：漏一行 ⇒ 红，把裸动词行点进来 ⇒ 也红）· `tsc` 与引擎套件绿

#### DependsOn
none

### Task 3: 三个 import 节点删除（技能面）

#### Objective
三个流的前段不再 import 上游文体技能：各删一个 import 节点、其 `Z1` 终端与 Failure Modes 行，把承接节点改到「自己生产下游要读的东西」，并把发散护栏落在 `cdd-design` 的 grilling 入口一句。

#### Files
packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
规格 §5.1 的三行落点表 · §5.2 的护栏落点 · `docs/identity/skill-anatomy.ts#AnatomyAuthorBootstrap`（`author-spec` / `author-plan` 的 bootstrap 字面，本任务不碰）

#### Produces
- `cdd-design`：根为 `explore-context`；`run-cdd-design-session` 与其 `Z1`、Failure Modes 行零残座；`run-grilling-session` 的 Do 加一句点 `alternatives-before-design` 的 id（不复述其正文）
- `cdd-spec-writer`：根为 `author-spec`，**Read** 为「本次会话落地的设计决策 + the target's structural contract（phase-spec/overall 变体另读父 overall）」，**Do** 首句改为 from the design decisions landed in this session 并**承接「目标即会话参数」那半句**（三种 target 各选 schema target、scope gates 与 handoff——这句随被删节点一起消失就再无处安放），**Fail** 首句改为设计决策不可用或写错
- `cdd-plan`：根为 `backfill-design`，它自己起草草稿并把草稿对回设计，**Read** 不再指 landed plan draft
- 三份各零 `superpowers` 命中，digraph 各自单根
- 两份 intro 的句子同批改口（它们本来就不含 `superpowers` token，文件级零命中看不见它们，而它俩正是每份文件第一段里把 import 说成真源的那一句）：`cdd-design` 的 `the imported brainstorm flow lands the request's design context` 改为「流自己的 `explore-context` 落地请求的设计上下文」；`cdd-spec-writer` 的 `Writes the target spec from the writing-spec import` 改为「spec 从本次会话落地的设计决策写出」

#### Steps
- `cdd-design`：删节点与其 `Z1`、Failure Modes 行，digraph 根改 `explore-context`；给 `run-grilling-session` 加护栏那一句 —— checkable: 该文件零 `superpowers`，mermaid 首行为 `A[explore-context]`，且 Do 里出现 `alternatives-before-design` 这个 id
- `cdd-spec-writer`：删节点与其 `Z1`、Failure Modes 行，`author-spec` 的 Read/Do/Fail 三字段按 Produces 改写 —— checkable: 该文件零 `superpowers`，且 `author-spec` 的 Do / Read / Fail 三个字段内按大小写不敏感零 `session output`（该字段族里三处：Do 一处小写，Read 与 Fail 各一处大写——只查小写会漏两处）（**臂只罩本任务改的那三个字段**：`self-review` 的 Read 里那一处属 Task 4，文件级的零命中因此归第二波，不在这里）
- `author-spec` 的 Do 承接「目标即会话参数」半句 —— checkable: 该 Do 里出现 `session parameter`，且 `single-spec` · `phase-spec` · `overall` 三个 target 词都在这一句里（成对：半句随节点消失 ⇒ 整个流不再说明三种变体按什么选出来）
- `cdd-plan`：删节点与其 `Z1`、Failure Modes 行，`backfill-design` 吸收草稿（Do 四步 · Read 两条）—— checkable: 该文件零 `superpowers` 且零 `landed plan draft`
- 两份 intro 改口 —— checkable: `grep -c 'the imported brainstorm flow' packages/kairos/skills/cdd-design/SKILL.md` 与 `grep -c 'from the writing-spec import' packages/kairos/skills/cdd-spec-writer/SKILL.md` 均为 0（臂点名那两句：`superpowers` 文件级零命中对它们无效，那两行本来就没这个 token）
- 三份形检查 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿（节点标签与 `###` 标题双向绑定）

#### Acceptance
三份零 `superpowers` · 两处 intro 不再把 import 说成真源（臂点名那两句）· 三个 digraph 单根且无 `Z1` · 没有节点声明一个无人生产的输入 · `author-spec` 的 Do 承接「目标即会话参数」（三种 target 各选 schema target / scope gates / handoff）· `alternatives-before-design` 只以 id 出现在 grilling 入口（成对：任一节点的 Read 点名一个前序已删节点的产物 ⇒ 本任务未完成；`author-spec` 的 Do 只说 from the design decisions 而不接那半句 ⇒ 该变体选择规则无家）

#### DependsOn
none

### Task 4: `run-cdd-docs-review-session` —— 同一个形状，换一个所有者

#### Objective
两份 writer 的 `self-review` 改写成 import 节点：节点名带它 import 的技能、Do 以 import 起句、Read 为空、Fail 首条是目标缺失；五问与**机械尾**逐字留作本变体的补充。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
Task 3 之后的两份节点链 · `self-review-obligations.test.ts` 的 `SELF_REVIEW_IMPORTERS` 与 `nodeOf(…, "self-review")`

#### Produces
- 两份文件各三处同名物改准：digraph 矩形标签 · 前一节点的 **Exit** 目标 · `###` 标题
- 节点 `run-cdd-docs-review-session`：Do（import 起句 + 五问与机械尾作补充）· Read（`nothing before the import`）· Exit（→ `commit-spec` / `commit-plan`）· Fail（目标技能缺失 → BLOCKED，第二条是需设计输入才可解的缺陷）
- 测试侧的节点名字面同批改准
- 三处注释里的节点旧名同批改口（没有一条臂读它们，所以必须点名）：`docs/identity/skill-anatomy.ts` 的 `SELF_REVIEW_OBLIGATIONS` 注册表头（`the authoring flows import that procedure for their own \`self-review\` node`）· `self-review-obligations.test.ts` 的文件头（同句） · `SELF_REVIEW_IMPORTERS` 的常量注释；importer 那一组测试自己的标题与失败信息也把节点叫旧名，同批改
- 三个适用面指针（规格 §2.3 的表逐行读出，**只点 id，不复述正文**）：`author-spec` 的 Do 与 `author-plan` 的 Do 各点 `facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`——两个写作节点各一次；`cdd-docs-review` 的义务清单是 id 的清单面，不抵这三个指针
- 文件级零 `session output` 归本任务：`self-review` 的 Read（`the written spec document + the session output it was authored from`）是 Task 3 的臂够不着的那一处，随本任务退场

#### Steps
- 逐份改三处同名物（标签 · 前一节点 Exit · 标题）—— checkable: anatomy 的双向绑定臂绿，且两份文件 `grep -n self-review` 的输出**各只剩 Do 里那一句**（矩形标签 `S[self-review]` · 前一节点的 Exit · `###` 标题三处同名物都已换名）。**文件级零命中归下一步**：Do 里那句 `The self-review questions this flow holds itself to live in the docs review procedure — import …` 还在，整文件计数在这一步仍为 1，它不得在此改口
- 改 Do 为 import 起句，把五问**与机械尾**写在本变体的补充里 —— checkable: Do 的第一个字节是 import 的 ref；`:::fill` 与 angle-bracket 两类机械尾字面仍在节点内；两份文件 `grep -c "self-review"` 各为 0（文件级零命中在改完 Do 之后转绿）
- 改 Read / Exit / Fail 三字段 —— checkable: Read 恰为 `nothing before the import`；Fail 首条含 `BLOCKED (install kairos`
- 改 `self-review-obligations.test.ts` 的节点名字面与名单 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（文件里的义务块双向等长臂归 Task 1、第一波已交付，本步只读节点名与名单）
- 改三处注释与 importer 那组测试标题里的节点名 —— checkable: `grep -rn 'self-review' packages/cdd-engine/src/docs/identity/skill-anatomy.ts packages/kairos/tests/self-review-obligations.test.ts | grep -c node` 为 0（臂只罩**节点名**：`self-review question(s)` / `self-review obligations` 这类概念指称留着，它们说的是义务集合，不是节点）
- 两份 writer 的写作节点各点三个 id（`facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`），一句一次、不进节点标题、不抄任一条的 `body` —— checkable: 三个 id 在 `author-spec` 与 `author-plan` 各自的 Do 里各出现一次，且三者的 `body` 字面在两份文件里零命中（**可判的只有前半**：`QUESTION_TITLES` 比的是标题，正文零复述归评审面）
- 文件级残留收口（本任务持有最后一处）—— checkable: `grep -ci 'session output' packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 0
- 成对自检：把标签漏改一处 —— checkable: `dangling node without a ### node definition` 或 `orphan ### section` 红；补回后绿

#### Acceptance
两份各一个 `run-cdd-docs-review-session`，三处同名物齐 · 节点旧名在这两份文件的注释与测试标题面零命中（只罩节点名，义务集合的概念指称留着） · 五问与机械尾逐字在册 · 两个写作节点各点三个新 id 一次，且三条 `body` 零复述 · `cdd-spec-writer` 全文件按大小写不敏感零 `session output` · 测试绿（成对：漏改标签 ⇒ anatomy 两臂逐份红；漏改 Exit ⇒ 作者节点路由到不存在的名字；把 import 从该节点删掉 ⇒ 义务块臂红；任一份漏点某个 id ⇒ 该 id 的适用面在 §2.3 的表里空一行）

#### DependsOn
Task 3

### Task 5: `cdd-close` 自持 Git 收尾菜单

#### Objective
`cdd-close` 不再 import 上游：`finish?` 换成自己的四选项与严格 typed-discard 门，前置由 `run-cdd-close-session` 自己拥有，I1 删上游指称保留结论，I2 收缩为提交规范，PR 正文的家交给 `mattpocock-skills:pr`。

#### Files
packages/kairos/skills/cdd-close/SKILL.md

#### Consumes
Task 2 落地的 `REF_KEYS` 与 `mattpocock-skills:pr` · 规格 §4.1–§4.3

#### Produces
- `finish?` 的 Do：merge / PR / keep / discard 四项各带做法；严格 typed-discard 门（字面 `discard`、大小写敏感、前后无空白、三次未给 ⇒ `Z2`）
- `run-cdd-close-session`：自持两个前置（验测试 → 读 base），不再以 import 起句
- I1：结论保留（不许 worktree），上游指称删除；I2：只剩 conventional commits + 无 attribution
- PR 分支点 `mattpocock-skills:pr`，**失败面按分支成对存在**：选中 PR 而环境里没有该插件 ⇒ 该分支报出可读的缺失、`close-issues` 仍可达；未选 PR ⇒ 整条收尾流程不因该引用受任何影响。这一对**不**由 Task 2 的 `skill-ref` 站点承载——本技能 inline 跑被 import 的流程、不经过派发，没有站点替它拒
- 该技能 `upstream` 零命中（五处，**其中两处大写**：intro 那句 · `Z1` 终端 · Do 里那句 `Upstream steps are not restated here` · I1 的 upstream worktree detection block · Failure Modes 表行 `Upstream superpowers plugin missing`），同批**文件级零 `superpowers`**（`description:` 在内——它随 import 一起退场，不是留一句指向已撤插件的安装指引）

#### Steps
- 写 `finish?` 的**四项做法**：`merge` · `PR` · `keep` · `discard` 各在 `finish?` 的 Do 里带一段自己的动作（merge ⇒ 合回 base 后先跑测试、绿了才删分支 · PR ⇒ 推送 + 建 PR 且正文指 `mattpocock-skills:pr` · keep ⇒ 不动并说明由用户处理 · discard ⇒ 仅在用户**明确要求**时提供）—— checkable: `## Node Definitions` 的 `finish?` 节里四个选项各有一段做法，且每段点名上面那件事（逐选项读该节的 Do 文本，不是文件级 grep）。**成对的「本来就有的、本步不改」臂**：四个选项词与那条严格 typed-discard 门（字面 `discard`、大小写敏感、前后无空白、三次未给 ⇒ `Z2`）在改动前后都在字节里——它们证这条门活下来了，不证这一步交付了什么；规格 §4.1 已写清菜单与 gate 语义今天就写着、缺的只是每项怎么做，所以按文件级读数的那半在本步跑之前就是绿的，判不出本步与「文件没动」的差别
- 改 `run-cdd-close-session` 的 Do 为自己拥有两个前置（验测试 → 读 base），删其 `Z1` 终端 —— checkable: 该节点 Do 不以 import 起句，digraph 里 `Z1` 零残座
- 删「Upstream superpowers plugin missing」那一行 Failure Modes（它原先挂在上一步的 Do 改写上，而那里唯一的 checkable 管不到它，因此单列一步）—— checkable: 该表行字面零命中
- 改 I1（删指称留结论）与 I2（只留提交规范）—— checkable: I1 里 `upstream` 零命中而 `No Worktrees` 仍在；I2 里 `## Test Plan` 零命中
- PR 分支点 `mattpocock-skills:pr`，并把两半失败面都写成节点内的句子（缺插件 ⇒ 可读的缺失且 `close-issues` 仍可达；未选 PR ⇒ 不受影响）—— checkable: 该 ref 在文件内出现一次，且两种情形的句子都在，`close-issues` 的 Do 不因它改变
- 改 `description:` 的指称 —— checkable: `grep -c superpowers packages/kairos/skills/cdd-close/SKILL.md` 为 0
- 残留收口 —— checkable: `grep -in upstream packages/kairos/skills/cdd-close/SKILL.md` 无输出（大小写不敏感才看得见那两处大写），且 `grep -c superpowers packages/kairos/skills/cdd-close/SKILL.md` 为 0
- 跑 kairos 套件 —— checkable: `pnpm -C packages/kairos exec vitest run` 绿（义务块的双向等长臂归 Task 1、第一波已交付，本任务不重开它）

#### Acceptance
`upstream` 按大小写不敏感零命中（五处逐处消失，两处大写在内）· 文件级零 `superpowers`（`description:` 在内）· `git worktree` 与 `GIT_COMMON` 仍零命中（同值臂，只证今天也没有）· 四选项齐备 · typed-discard 成对臂 · `## Test Plan` 零残留 · `pr` ref 在册 · PR 面两半各自成立（成对：缺插件且选中 PR ⇒ 可读缺失而 `close-issues` 仍可达；未选 PR ⇒ 收尾不受该引用影响），且两半都不由 `skill-ref` 承载

#### DependsOn
Task 2

### Task 6: 消费面六个面与两条 changeset

#### Objective
安装契约的事实落到它每一个消费面，同一页上的兄弟语句一起改准；两个包各有一条 changeset，因为没被点名的包不发版。

#### Files
README.md · README.zh-CN.md · packages/kairos/README.md · packages/kairos/README.zh-CN.md · AGENTS.md · docs/diagrams/src/architecture.en.json · docs/diagrams/src/architecture.zh-CN.json · scripts/emit.ts · .changeset/

#### Consumes
Task 2 的 `plugins.ts` 退场与 Task 5 的 `cdd-close` 改动 · 规格 §6.2 的六面清单

#### Produces
- `packages/kairos/README.md` 与 `.zh-CN.md`：安装表首句只装一个上游 · 表内 superpowers 行各删 · 「the first three rows below」改前两行 · `--include-recommends` 那句的 `core three` 改 `core two`（zh 同步） · 共存段的语法示例（`/superpowers:*`）改为仍在用的 `/mattpocock-skills:*`（zh 同步）
- 根 `README.md` 与 `README.zh-CN.md`：首句不写插件个数 · 表内 superpowers 行各删
- `AGENTS.md`：上游那句收窄为一个上游、一个引用家族
- 图源 `architecture.{en,zh-CN}.json` 的 `sublabel` 只列一个上游，`pnpm run emit` 重生 HTML
- `scripts/emit.ts` 的 marketplace 描述同批改准
- `.changeset/` 两条：`cdd-engine` minor 与 `kairos` minor，正文各写自己的面与迁移面；集合一律用成员点名、个数不承担身份——`cdd-docs-review` 那五处旧 `eight` 读数逐处点名，义务指路清单随 `SELF_REVIEW_OBLIGATIONS` 长出（`alternatives-before-design` · `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence` 逐条点名，不写行数），`REF_KEYS` 那一条点名退场的键（`superpowers:brainstorming` · `superpowers:writing-plans` · `superpowers:finishing-a-development-branch`）与入册的 `mattpocock-skills:pr`；句中当步序的计数按 `count-is-not-identity` 读作一步、不承担集合的身份。**这条面没有机械臂**：本任务的 changeset 步唯一可判的是 `changeset status` 的输出（判包名），正文的「成员 vs 个数」只有内容评审读得出——成对臂记在评审面，不冒充机械臂

#### Steps
- 逐面改 kairos README 两语五件（首句只写一个上游 · 行数指面句 · 表行 · `core three` 改 `core two` · 共存段的语法示例改 `/mattpocock-skills:*`） —— checkable 两半并存：① **文件级**零 `superpowers`——`grep -c superpowers README.md README.zh-CN.md packages/kairos/README.md packages/kairos/README.zh-CN.md` 四行读数各为 0（`43a527ff` 已把共存段示例换成 `/mattpocock-skills:*`，本臂因此不再有例外段）；② 五件逐件读出——两语各由 `grep -cE '^\| (kairos|mattpocock-skills) \|'` 读出幸存的安装行，并逐件对上：首句只写一个上游 · 指面句指前两行 · superpowers 表行零（`grep -c '^| superpowers |'`）· `core three` 改 `core two` · 共存段示例为 `/mattpocock-skills:*`，同页一致与两语一致各自成立。**这两半在本树上已绿**（`10a6033f` 落了安装契约面、`43a527ff` 落了共存段示例），故这条臂读作**回归护栏**：它判的是这五件不被后续改写带回去，这一步的交付因此是「保住并逐件读准」，不是「把它们变绿」
- 改根 README 两语两件（首句不写插件个数 · 表行）—— checkable 三件并存：① 两语一致（首句与表行两语同形）；② 首句的**同页一致**（首句与同一页那张安装表说的插件数相同——要么都不写个数、要么写同一个。两语都保留同一个错数时 ① 绿而 ② 红，`README.md` 与 `README.zh-CN.md` 的首句正压在那张安装表上方；规格 §6.2 自己写着这正是「同页一致」与「两语一致」要分成两条臂的理由，① 单独因此当不了臂）；③ 该页零 `superpowers` 表行。读数：两语首句里 `installs three plugins` 与 `安装三个插件` 各零命中（删数而不改数，同 Task 1 对表行的读法），安装表按 `grep -cE '^\|\s*\*\*(kairos|mattpocock-skills)\*\* \|'` 读出剩下那两条安装行、`superpowers` 行零命中
- 改 `AGENTS.md` 那一句 —— checkable: 该句不再把 superpowers 列为上游
- 改图源两语的 `sublabel` 并重生 —— checkable: **源与产物各读一次**——`grep -c superpowers docs/diagrams/src/architecture.en.json` 与 `docs/diagrams/src/architecture.zh-CN.json` 各为 0，**且**同一 grep 在 `docs/diagrams/architecture.en.html` 与 `docs/diagrams/architecture.zh-CN.html` 各为 0（新 `sublabel` 只点名 `mattpocock`，两语同批改口）。`pnpm run emit` 后 `pnpm run emit:check` 绿只是**相邻的派生半**：它比的是重生结果与已提交产物，源一字未动时重生出同一份 HTML 同样绿——分工与 `scripts/emit.ts` 那一条相同
- 改 `scripts/emit.ts` 的 marketplace 描述（`SOURCE_TOP.metadata.description`），**臂读产物不读 `emit:check`** —— checkable: `grep -c superpowers scripts/emit.ts` 为 0；`pnpm run emit` 之后 `grep -c superpowers marketplace/source.json` 与 `grep -c superpowers .claude-plugin/marketplace.json` 各为 0，且两者读出的 `metadata.description` 是改写后的那一句。`emit:check` 只作相邻的派生半：它证生成物新鲜，不证这句话动过——描述一字未改时它同样绿
- 写两条 changeset —— checkable: `pnpm exec changeset status` 的**输出**同时列出 `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos`（同一条命令、同一份输出可判两半：只写 `kairos` 一条时它只列一个包）。**退出码抓不到这一半**：本树上零条 changeset 才让它 exit 1、一条就 exit 0，于是 `pnpm run validate` 与 `changeset status` 都放过「`cdd-engine` 的字节变了却没有账」；`version-sync` 证的是版本号收敛，它不读 `.changeset/`。可判的只有输出里的包名

#### Acceptance
六面逐面改准 · 同页一致与两语一致各自成立 · 两条 README 臂各自只声明它那一步承载的读数（kairos：「四个 README 文件各零 `superpowers` + 五件逐件读出」；根：「两语一致 + 首句的同页一致 + 表行零命中」）——四个 README 文件（两份根 + 两份 kairos）各零 `superpowers`，共存段的语法示例也换成仍在用的那条上游 · 图源两语与两份重生 HTML 各零 `superpowers` · `emit:check` fresh（它只证生成物新鲜），且两个 marketplace 产物的 `metadata.description` 不再点名 superpowers · 两条 changeset 各点名一个包，判据是 `pnpm exec changeset status` 的输出里两个包名同时出现（成对：只写 `kairos` 一条 ⇒ 同一份输出只剩一个包名，而 `validate` 与退出码仍绿）

#### DependsOn
Task 2 · Task 5

### Task 7: `CDD_BLOCKED_GATES` 从闭集派生，不再手抄

#### Objective
`surface/index.ts` 的 `CDD_BLOCKED_GATES` 是同一份站点集合的**第五个手工副本**：本相位把 `skill-ref` 追加进它，而那个文件不在 Task 2 的写权面里。同一件事的另外三处都由编译器强制（`RowStation` 联合 · `WORDS.refusal.stations` 按该类型键控 · `RouteRenderer#rowWord` 的穷尽 `switch`），只有这一处不强制、也没有任何臂读它。改成从闭集派生。

#### Files
packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/__tests__/

#### Consumes
`run/gate/preflight.ts#PreFlightGateName` 与 `PRE_FLIGHT_GATE_NAMES` · `ROW_STATIONS` · `STRUCTURE_ROWS`

#### Produces
- `CDD_BLOCKED_GATES` 由 `PRE_FLIGHT_GATE_NAMES` 派生：取结构与站点全集，减去**明写在注释里**的两个自有面行（`graph` · `plan-ledger`，它们保留 `cdd <verb>:` 形态）
- `CDD_BLOCKED_GATES` 加 `export`：派生值在模块加载时算定，不导出就没有可注入的缝合面，臂只能去比对手抄字面
- 一个臂，形状是一条**等式**：测试现算 `PRE_FLIGHT_GATE_NAMES.filter((r) => r !== "graph" && r !== "plan-ledger")`，断言它**深等于** `CDD_BLOCKED_GATES`。两向都可红——① 常量若仍是手抄名单，闭集里加一个站点就让等式左多右少；② 把 `graph` 从减法名单移走，常量多出 `graph`，等式不成立

#### Steps
- 把常量改成派生式，`graph` / `plan-ledger` 的减法写成一处带注释的名单 —— checkable: `pnpm -C packages/cdd-engine exec tsc --noEmit` 绿，且 `grep -c '"skill-ref"' packages/cdd-engine/src/surface/index.ts` 为 0（不再手抄任何成员）
- 写臂：在测试里现算 `PRE_FLIGHT_GATE_NAMES` 减去那份例外名单，断言它深等于导出的 `CDD_BLOCKED_GATES` —— checkable 两向都红得起来：① 常量若回到手抄，闭集里加一个站点即不等；② 把 `graph` 从减法名单移走即不等（同一份行为面另有 `surface/commands/__tests__/commands.test.ts` 判 `tree-clean` 保锚、`graph` 保 `cdd implement:`，两处同向变红）。**不写「仿真站点 +1」那一臂**：常量在模块加载时算定，push 发生在派生之后，那一半在正确实现上就红
- 跑 `surface` 切片 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface` 绿

#### Acceptance
`CDD_BLOCKED_GATES` 里没有任何手抄成员（`skill-ref` 与其余站点名都不以字面出现）· 派生式在站点增删时自动跟随：测试现算的减法名单与导出的 `CDD_BLOCKED_GATES` 深等（两向：常量若回到手抄，闭集增删即不等 · 减法名单被改即不等）· `surface` 切片绿

#### DependsOn
Task 1 · Task 2

### Task 8: 给唯一那个非节点引用补上动词形

#### Objective
`cdd-close` 的 `finish?` PR 选项写 `its body is authored under \`mattpocock-skills:pr\``，而依据是**规格 §4.3 的引用形条款**：引擎把 `pr` 当成 import 那一类（在 `env/process/host.ts#REF_KEYS` 里、由派发前的 `skill-ref` 站点解析），所以散文也必须用一个**动词**带出它，不能用一个介词。`under` 可以被读成「以它的风格」，而「风格」正是本相位撤掉上游的理由。树上的先例要分两类读：第一方引用以 `Import` 起句（`cdd-plan` 与 `cdd-spec-writer` 的 Do 里各一处 `Import \`/kairos:cdd-docs-review\``；`cdd-design` 那两处句首 `Import` 点的是 `kairos:cdd-spec-writer`，它对 `cdd-docs-review` 的引用是小写、句中），而另一处上游引用是**小写、句中**的动词形——`cdd-design` 的 `run-grilling-session` Do 里写作 `Then import \`/mattpocock-skills:grilling\``，不在句首。**引擎说这是一次引用，散文说 under**；同一个动词，不建节点。

#### Files
packages/kairos/skills/cdd-close/SKILL.md

#### Consumes
**规格 §4.3 的引用形条款**（`## Design` 下「引用形与仓里其余上游引用一致」那一条——本任务的唯一设计来源）· `finish?` 的 PR 选项（Task 5 交付的四选项之一）· `env/process/host.ts#REF_KEYS` 里的 `mattpocock-skills:pr`

#### Produces
- PR 选项的正文形从 `its body is authored under \`mattpocock-skills:pr\`（pi：/skill:pr）` 改成 `author its body by importing \`/mattpocock-skills:pr\`（pi：/skill:pr） and following that template`
- 三节字形（`## Summary` · `## Evidence` · `## Merge Danger`）与「缺插件时的结局住 Failure Modes」两句均不动

#### Steps
- 改那一句的动词形，保留两个拼写与三节名 —— checkable: `grep -c 'by importing \`/mattpocock-skills:pr\`' packages/kairos/skills/cdd-close/SKILL.md` 为 1，且 `grep -c 'authored under' ...` 为 0
- 复核同形：另一处上游引用（`cdd-design` 的 grilling）仍是小写句中动词形 —— checkable: `grep -c 'import \`/mattpocock-skills:grilling\`' packages/kairos/skills/cdd-design/SKILL.md` 为 1（成对：把那一处改成介词形 ⇒ 归零，本步红）
- 跑 kairos 套件 —— checkable: `pnpm -C packages/kairos exec vitest run` 绿

#### Acceptance
PR 选项以 `importing` 带出引用，`authored under` 零命中 · 三节名与 Failure Modes 的指路句未动 · `cdd-design` 的 grilling 引用仍是小写句中动词 `import`（成对：把那一处改成介词形 ⇒ 该读数为 0，本步红）

#### DependsOn
Task 5

### Task 9: `cdd-dev` 的 I7 —— 需求先落文档，再落树

#### Objective
`cdd-dev` 的不变量表在 I4（控制流不许手写）与 I5（文档回填的时机）之间空着一格：**用户在相位进行中提出的需求**。它既不是一份文档的回填，也不经过派发——它落进树的那一刻没有任何一轮评审见过它，而评审判的正是派发出的 diff。补上 I7，让「先后」成为可判的形状。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md

#### Consumes
`cdd-dev` 的 I1–I6（尤其 I4 与 I5 的分工）· 规格 §7 的判据表

#### Produces
- 不变量表新增 **I7 — Requirement lands in the documents first**（英文，与既有六行同形；正文取规格 §7.3 引的那段单元格正文）
- 表内不新增节、不改既有六行

#### Steps
- 在 `## Invariants` 表尾追加 I7 一行，正文取规格 §7.3 引的那段单元格正文 —— checkable **两条臂，各判一个事实、互不代答**：**起头臂**只判首格的 id 与加粗边界 —— `grep -c '^| I7 | \*\*Requirement lands in the documents first\*\* — ' packages/kairos/skills/cdd-dev/SKILL.md` 为 1（整格加粗、把正文裹进加粗 ⇒ 答 0 而红；**正文被改写的行仍答 1，本臂对它不表态**）；**正文相等臂**判规格那格要的逐字一致 —— `diff <(grep '^> \*\*Requirement lands in the documents first\*\*' docs/kairos/specs/2026-12-01-engine-doc-tooling-p49-design.md | sed 's/^> //') <(sed -n 's/^| I7 | //p' packages/kairos/skills/cdd-dev/SKILL.md | sed 's/ |$//')` 输出为空（改写一个词 ⇒ 非空而红；这一半没有别的命令承载它）；表行自首行连续到 I7 —— `grep -c '^| I[1-7] ' packages/kairos/skills/cdd-dev/SKILL.md` 为 7
- 复核消费面纯净 —— checkable: 该行内零相位号（`P4[0-9]`）、零程序历史措辞、零 `superpowers`
- 跑 kairos 套件 —— checkable: `pnpm -C packages/kairos exec vitest run` 绿

#### Acceptance
I7 在册，且该行以 `| I7 | **Requirement lands in the documents first** — ` 起头——加粗只包住名字，整格加粗让这条读数归零（起头臂只判这一半，**正文被改写它看不见**）· 该行第二格与规格 §7.3 引的单元格正文逐字一致，**这条相等由第 1 步的正文相等臂（那条 `diff`）承载**：输出为空即成立，改写一个词即非空 · 不变量表恰七行 · 该行不含相位号与程序历史（成对：把「需求先落文档」写成一句提示而不进表 ⇒ 表仍六行，本条不成立）

#### DependsOn
Task 8

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 七任务三波（波宽 3 / 3 / 1，由 `DependsOn` 派生）：引擎的声明面（注册表 8→12 + 第四个 presence 值 + 三类骨架的 `## Rejected approaches`）· 引用键与派发前可解析 · 三个 import 节点删除 · `run-cdd-docs-review-session` 改写 · `cdd-close` 自持菜单 · `cdd-docs-review` 指路清单 · 消费面六面与两条 changeset | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.2 | 2026-12-01 | 评审 r1 九条全部落稿：三个适用面指针归 Task 4（`author-spec` / `author-plan` 的 Do 各点三个 id）· Task 3 的 `session output` 臂收窄到它改的三个字段，文件级那条归 Task 4 · Task 5 的残留臂改为 `upstream` 大小写不敏感五处零命中加文件级零 `superpowers`，Failure Modes 表行单列一步 · Task 2 的计数臂换成 `four.*station` 全族 · Task 1 第一步换成会红在注册表上的 id 相等臂 · Task 5 的 PR 面补齐两半并声明不由 `skill-ref` 承载 · Task 3 补「目标即会话参数」的承接与其臂 · Task 7 的 kairos README 臂改为表行零命中加四件逐件 · `skill-ref` 钉为站点行 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.3 | 2026-12-01 | **编排者的结构面改动（计划评审 r2 的 B1）**：Task 6（`cdd-docs-review` 的指路清单 8 → 12）整块并入 Task 1，消费面任务重编号 7 → 6，波宽由 3/3/1 变为 3/2/1。理由：`self-review-obligations.test.ts` 同时持有 `QUESTION_TITLES` 的相等臂与 `obligationIdsOf` 的缺失/长度臂，注册表加四行会让它红，而唯一能让它绿的改动在 `cdd-docs-review` 那份文件里——于是 Task 1 在波 1 声称的绿、与 Task 4 / Task 5 在波 2 声称的绿，都压在一个波 2 才交付的任务上。**注册表与它的每一个读者必须在同一次提交里动** | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.4 | 2026-12-01 | 评审 r2 七条全部落稿：Task 1 的读数按臂切开（注册表步只挑 `id` 数组与 `QUESTION_TITLES` 两支，义务块双向等长臂在指路清单步转绿，整文件绿留到那一步）· Task 1 补 `DOC_FACES` 三类面行并钉角色 `decision`，补上「填了该节的文档零拒收／面行挖掉即拒收」的成对臂 · Task 1 的 registry 行与 assembler 发出合成一步（`#assertConsumed` 认槽不认 `presence`，分两步中间态每次骨架读取都抛）· Task 2 的解析粒度钉为命名空间 → 安装行，反臂换成把 `superpowers:*` 键加回 `REF_KEYS`（`kairos:no-such-skill` 按命名空间会命中 `kairos` 行、绿着）· Task 2 的静态臂改为 `PRE_FLIGHT_GATE_NAMES` 的成员读，`--dry-run` 降为空闲树上的冒烟 · Task 3 补两份 intro 的改口与点名那两句的臂 · Task 4 把 `docs/identity/skill-anatomy.ts` 与三处注释、importer 那组测试标题的节点旧名纳入（臂只罩节点名，义务集合的概念指称留着） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.5 | 2026-12-01 | 评审 r3 五条全部落稿：Task 2 的 `skill-ref` 拒绝句补上词表那一条链（`RefusalWords` 模板 · `StationWording` 格子 · `Boot#wordingOf` 填充），`packages/cdd-engine/src/bin.ts` 进 Files，验收臂改为报文含该句与解析不到的键 · Task 2 的普查臂由一条正则改为六句字面逐条零命中（`#stations` 的两处内联注释本就没有 `station` token）· Task 1 的 `skeleton.test.ts` 显式进 Files 并单列 `FILLS` 一步（与 `SINGLE_SPEC_BODY` 同类的手抄表）· Task 1 的判据面只保留可表达的两条，「挖掉面行即拒收」改为由通用未映射标题臂承载 · Task 4 第一步的臂收窄到三处同名物，文件级零 `self-review` 移到改完 Do 的那一步 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.6 | 2026-12-01 | 评审 r4 两条全部落稿（一条 blocker、一条 warn）：Task 2 的普查臂**加宽而不是替换**——族级 `grep -rni "the four.*station"` 与六句续行字面、`plan dispatch nine` 三条臂并存，族的成员由 grep 量出而非由六句断言（六句说的是 `all four` / `four rows` / `four yields`，只是族主干折行后的续句），任务验收格同步补上该 grep；六条字面里那条整句在 `run/advance/reads.ts` 折了行、改动前后恒答零，改为行内片段 `All four answer the`，并在步内注明另半句由同一次编辑一并消失 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.7 | 2026-12-01 | 评审 r5 三条全部落稿（0 blocker + 3 warn）：Task 2 的普查补进五处幸存者（`run/advance/reads.ts` 的 `so the four rows judge nothing and stand down` · `run/gate/preflight.ts` 的 `then all four yield and judge nothing` · `run/gate/__tests__/gate.test.ts` 的两行 `stands all four stations down` · `run/gate/refusal.ts` 的行集计数），并把「族的成员由 ① 量出」改为「由 ① 与 ② 的并集量出」，同批写明「新幸存者 ⇒ ② 同批加一行」的维护面；`packages/cdd-engine/src/run/gate/refusal.ts` 进 Task 2 的 Files 并单列一步，把 `RefusalFacts.station` 注释里的行集个数删掉而不改数（那个集合的身份住在 `preflight.ts#PreFlightGateName` 与 `PRE_FLIGHT_GATE_NAMES`）；Task 6 的 marketplace 描述臂改读两个生成产物（`metadata.description` 零 superpowers），`emit:check` 降为相邻的派生半；Task 6 的 changeset 成对臂改读 `changeset status` 的输出（两个包名同时出现），并写明 validate 与 `changeset status` 的退出码都抓不到这一半 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.8 | 2026-12-01 | 波次评审（W1）r1 两条全部落稿（0 blocker + 2 warn）：Task 1 补上 kairos README 两语的 `cdd-docs-review` 表行——注册表长到十二之后那一行仍写「八条」，而计划里没有任务点它（Task 1 的五处 `eight` 是程序自己的读数、Task 6 的 kairos README 面只覆盖安装表），Files / Produces / Steps / Acceptance 同批补，臂写成 `eight` 与「八条」各零命中；Task 2 的 `skill-ref` 臂拆成两半——拒绝句由 `RefusalWords.skillRef` 派生（断言模板被填过：输出里 `{keys}` 零命中且不等于模板原样），生产者那半由 `reads.ts#stationsOf` 的 `refKeys` 读函数注入一个解析不到的键来真到达，成对臂是默认键集全可解析时该行不出现 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.9 | 2026-12-01 | 评审 r6（`doc-drift` 重开）三条全部落稿（0 blocker + 3 warn），三条同一形状——臂在步骤跑之前就绿，于是判不了这一步做了没有：Task 6 的根 README 步补成三件读数（两语一致 · 首句的同页一致 · 表行零命中），Acceptance 与步骤对齐、只声明步骤真正承载的读数（kairos 与根不再同形）· Task 6 的图源步改为源与产物各读一次（两份 JSON 源与两份重生 HTML 各零 `superpowers`），`emit` + `emit:check` 降为相邻的派生半 · Task 5 的 `finish?` 步改读四个选项各自的**做法段**，四个选项词与严格 typed-discard 门写成「本来就有的、本步不改」的成对臂 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.10 | 2026-12-01 | **分支终审 r1 的两条编排者侧改动**：① Task 6 的 Produces 与 Acceptance 按已落地的树改准——共存段的语法示例已由 `43a527ff` 换成 `/mattpocock-skills:*`，于是四条 README 文件各零 `superpowers`，计划里那句「留在两语里」的例外取消（这是一次**事实对齐**，不是新增交付）· ② 追加 **Task 7**：`surface/index.ts#CDD_BLOCKED_GATES` 是同一站点集合的第五个手工副本，本相位把 `skill-ref` 手抄进去而那个文件不在 Task 2 的写权面里；另三处都由编译器强制，只有这一处不强制、也没有臂读它。Task 2 已闭合，故按计划自己的规矩以新任务进场（`DependsOn: Task 1 · Task 2`；按 `docs/judging/task-graph.ts#batches()` 的实际派生，它与 Task 4 / Task 5 同层——`[1,2,3] · [4,5,7] · [6]`——而那两个已交付、已波次评审、已闭合，故 Task 7 单独成一批派发，不是第 4 波） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.11 | 2026-12-01 | 评审 r7（`doc-drift` 重开）三条全部落稿（0 blocker + 3 warn）：Task 6 的 kairos README 步回改准——删去「不在本臂射程（两语各保留）」那半句，条目表由四件改五件（补「共存段语法示例改 `/mattpocock-skills:*`」），臂写成文件级零 `superpowers` 加五件逐件读出，并声明两半在本树上已绿、按回归护栏读，Acceptance 的 kairos 半边同步到同一组读数 · Task 7 的臂换成一条可判的等式——`CDD_BLOCKED_GATES` 加 `export`，臂现算 `PRE_FLIGHT_GATE_NAMES` 减例外名单并断言深等，两向都可红，不再要求「仿真站点 +1」（常量在模块加载时算定，push 落在派生之后，那一半在正确实现上就红） · v0.10 行的波次说法改真：Task 7 与 Task 4 / Task 5 同层，那两个已闭合，故它单独成一批派发 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.12 | 2026-12-01 | 分支终审 r2 三条 warn 全部落稿（`rejected 0`），三条是同一个形状——同一份事实的另一个读者没有人给它派活：① `cdd-dev` 的 `CDD_BLOCKED_GATES` 名册补上 `skill-ref`，该文件进 Task 2 的 Files（它是同一集合在随包散文里的唯一读者，本相位漏派了它），并配一条派生臂——名册与 `surface/index.ts#CDD_BLOCKED_GATES` 判集合相等，两向可红（漏一行 · 点进裸动词行），住 `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲ 臂；② `mattpocock-skills:pr` 的 pin 落在 `env/process/__tests__/process.test.ts` 的 ref 臂上（与三个 `DISPATCH` ref 同形），成对臂是把它移出 `REF_KEYS` ⇒ 红；③ 两条 changeset 的计数改写为集合成员（`cdd-docs-review` 的五处旧 `eight` 读数逐处点名；`REF_KEYS` 那条删数），Task 6 的 Produces 同批写明这条写作面 · **一次出 finding 面的事实修正**：Task 2 的 Consumes 把 `REF_KEYS` 写成十二项（实为十项，十二是注册表的读数），按本相位自己的 `count-is-not-identity` 删数而不改数 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.13 | 2026-12-01 | 评审 r8（`doc-drift` 重开）三条 warn 全部落稿（`rejected 0`），三条都是 `count-is-not-identity` 落在本相位自己写的东西上：① Task 6 的 changeset 子句改成对已交付的两份 note 的**描述**而不是期许——集合用成员点名，`REF_KEYS` 那一条点名 `superpowers:brainstorming` · `superpowers:writing-plans` · `superpowers:finishing-a-development-branch` 与入册的 `mattpocock-skills:pr`，`cdd-docs-review` 那一条逐条点名新入册的义务 id，两份 note 的正文同批改成枚举（与 `cdd-dev` 那一条、`Three upstream writing-style imports leave the flows` 这类句中步序计数分开记），并写明这条面没有机械臂、成对臂记在评审面，不冒充机械臂 · ② 同一个事实的两个读者派活不均——`packages/cdd-engine/src/env/process/__tests__/process.test.ts` 进 Task 2 的 Files，`REF_KEYS` 那一步点名该 ref 臂与它的成对红，Acceptance 的「`pr` 在册」改成点名那条 pin，并写明 `provision.test.ts` 的解析臂循环 `REF_KEYS` 自己、退役与 pin 会一起走 · ③ `cdd-dev` 条目里的「`CDD_BLOCKED_GATES` 的第二处读者」两种读法都不成立，改成「随包散文里的唯一读者」并带上 `grep -rl dispatch-input packages/kairos/skills` 那一条读法；同批对齐评审 note 里的措辞不一致：Produces 写「集合相等」而 Acceptance 写「逐行相等」，臂先排序再比，Acceptance 改为集合相等；同批把 v0.12 行里同一句序数改正（「第二处读者」改为「随包散文里的唯一读者」），并补回该行末尾的单元分隔符（它的单元格数现在与表头一致）；历史行不再复逃被驳倒的说法 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.14 | 2026-12-02 | **交付（`cdd-close`）**：六个 `### Task` 块 + 追加 Task 7，波宽 3 / 3 / 1 与 Task 7 单批 · 35 提交 52 文件 +1276/−234 · 分支终审 3 轮后 APPROVED（0 findings）· `pnpm run validate` exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.15 | 2026-12-02 | **收口后的第 76 条 finding（用户提出 · 非评审轮）**：`cdd-close` PR 选项的 `authored under` 改为 `by importing … and following that template`（由 **Task 8** 承接；收口后那次裸提交 `63225cca` 已撤销，因为无 diff 可判）。**流程事实**：引擎对分支面答 `face-closed`，改动落在 SKILL.md 故不出 `doc-drift`，I4 的带内审计没有 resume 可用——审计落回作者读发布正文。`pnpm run validate` 复跑 exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.16 | 2026-12-02 | **把第 76 条 finding 收回流程**：追加 **Task 8**（`DependsOn: Task 5`）承接那句动词形；同时撤销收口后那次裸提交 `63225cca`——**一轮评审需要一个可判的 diff，而裸改让 diff 为空**。Task 8 的 `Files` 只有 `cdd-close/SKILL.md` 一处 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.17 | 2026-12-02 | **任务集追加 Task 9**（`DependsOn: Task 8`）：同一批要求带进来的第二条 —— `cdd-dev` 补 I7。按 `DependsOn` 派生，**依赖层集**为 {1,2,3} · {4,5,7} · {6,8} · {9}，**层宽** 3 / 3 / 2 / 1；层集不是派发批次 —— Task 7 与 Task 8 各按自己的收口单独成批（见 v0.10 · v0.14 · v0.16），实际派发的批里 Task 9 是它自己的一批（前序 Task 8 闭合在先）。Task 9 排在 Task 8 之后有语义理由：**这条纪律正是 Task 8 那次修复的成文** | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.18 | 2026-12-02 | 计划评审 r9 三条 warn 全部落稿（`rejected 0`）：Task 8 的 `Consumes` 补上**规格 §4.3 的引用形条款**（这个任务的唯一设计来源，由规格 v0.15 补写、v0.16 收紧），`Objective` 同批点名该条款为依据 · Task 8 的 `Objective` 换成树上的实际拼写——另一处上游引用是**小写、句中**的动词形，只有第一方引用是句首 `Import`，两类分开记；第 2 步的臂改为点名 `cdd-design` 里那处 grilling 引用（未改 ⇒ 1 · 改成介词形 ⇒ 0），并删掉「其余三处上游引用」这个计数——那三条命中全是第一方引用 · Task 9 的验收加一条**整行字节臂**（读该行的格界与加粗边界：整格加粗或被改写的正文都归零），删掉没有命令承载的「逐字一致」措辞——v0.14 记下的欠账本条结清 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.19 | 2026-12-02 | 波次评审（W8）r1 的唯一一条 warn 落稿（`rejected 0`）：Task 8 的 `Objective` 换回树上的实况——第一方形的句首载体点 `cdd-plan` 与 `cdd-spec-writer`（`cdd-design` 那两处句首 `Import` 点的是 `kairos:cdd-spec-writer`，它对 `cdd-docs-review` 的引用是小写、句中），grilling 那一处点 `run-grilling-session` 而不是本相位已删的 `run-cdd-design-session`。这条不动一个交付字节：`Files` / `Produces` / `Steps` / `Acceptance` 全部不变 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.20 | 2026-12-02 | 计划评审 r10 的唯一一条 warn 落稿（`rejected 0`）：Task 9 的第 1 步与验收把一格拆成两条臂——**起头臂**只判首格 id 与加粗边界（整格加粗 ⇒ 归零；正文被改写的行仍答 1，它对这一半不表态），**正文相等臂**用一条 `diff` 判该行第二格与规格 §7.3 引文的逐字一致（输出为空即成立、改写一个词即非空），两个结论各归各自的命令，验收里那句「逐字一致」同批点名由这条 diff 承载；v0.18 删掉该措辞留下的那格欠账由这条可跑的相等结清——规格那格要的事实现在有命令读它，而不是被措辞删掉 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.21 | 2026-12-02 | 分支终审 r4 两条 warn 全部落稿（`rejected 0`），两条都是同一个集合的散文读数：① `cdd-docs-review` 的五处计数读数**删数，不改数**——`description:` · **Dispatch round** · **Author-side self-check** · 义务块段首 · I1 由 `twelve` 改成不带个数的说法，与同一相位在 kairos README 两语表行、`run/gate/refusal.ts#RefusalFacts.station` 行集注释用的是同一条读法（`count-is-not-identity` 在本相位自己身上再适用一次：集合的身份住在 `SELF_REVIEW_OBLIGATIONS` 与紧跟每处的那份指路清单里）。成对臂由 Task 1 的 `grep -c eight` 换成两条并列读数——`grep -c eight packages/kairos/skills/cdd-docs-review/SKILL.md` 与 `grep -c twelve` 同参数各为 0，且指路清单仍十二条——换掉旧臂的理由是发货前的状态拼的是 `twelve` 而不是 `eight`，单靠 `grep -c eight` 会放过一个写回去的 `twelve`，这一对才把它关上；**数字形（`the 12 obligation ids`）不在本臂射程内**，两处读数对它同答 0，要覆盖得另起一条臂 · ② v0.17 行把**依赖层集**与**实际派发的批**分开写：`{1,2,3} · {4,5,7} · {6,8} · {9}` 是 `DependsOn` 派生出的层集（层宽 3 / 3 / 2 / 1），派发批次是另一件事——Task 7 与 Task 8 各按自己的收口单独成批，Task 9 是它自己的一批。裁定第 2 条括注里的「Task 9 与 Task 4 / 5 / 7 同层」与树不符（Task 9 的 `DependsOn` 是 Task 8，它在 {6,8} 之后独处一层），本行按树的实际派生写，裁定的意图（两个词各归各的）照旧 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.22 | 2026-12-02 | 计划评审 r11 三条 warn 全部落稿（`rejected 0`），三条各是「同一事实的第二处」：① `## Constraints` 里那条存量文档约束收窄成规格 v0.16 的孪生句——本程序里除本相位之外的既有 spec / plan / overall 既不被判也不被回填，本相位自己的 spec 与 plan 不在射程内（面域见 D109）；收窄之前那一版按字面禁止本相位 v0.15 起对这两份文档的每一次修改，与 I7 行给出相反指令 · ② Task 1 第 2 步与第 4 步对同一 `describe` 组的指路改用现名——旧标题正是第 2 步的 `grep -c eight` 臂要求消失的那一个，两条陈述不能同时成立；交付的拆分与步序不动 · ③ v0.21 行把换臂的理由改成它真正交付的那件事——发货前的状态拼的是 `twelve`，单靠 `grep -c eight` 会放过它，这一对关的是它；并明写数字形不在本臂射程内 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.23 | 2026-12-02 | **第二次交付（`cdd-close`）**：Task 8（引用形的动词）与 Task 9（`cdd-dev` 的 I7）各一批，前者波次评审 1 条、后者 0 条；计划合计 11 轮评审 42 条（全相位 100 条）。`pnpm run validate` exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
