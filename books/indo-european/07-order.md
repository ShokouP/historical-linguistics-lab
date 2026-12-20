# 07　拉丁语的宾语常放在哪里

[印欧语言学研习本](README.md)　/　[书架](../README.md)

同样是拉丁语，一句台词让人停下脚步，一份契据请公证人写下文书。若在台词里给“停”画圈，给“脚步”画线，圈在前面。换成契据里的“写”和“文书”，圈却在后面。想判断哪种顺序更常见，得先说清楚，每读完一句，究竟在哪一栏记一次。

## 从两条记录开始

下表摘取两组由研究者标注过的词。第一行出自小塞涅卡的悲剧《疯狂的赫拉克勒斯》，第二行出自意大利托斯卡纳地区的一份拉丁语契据。数字是词在各自句中的位置。三处较长的拉丁语词，可以先不读出声，直接用编号做题。

| 记录 | 原文 | 借助语境理解 | 动词 V | 宾语的中心词 O |
|---|---|---|---|---|
| CIRCSE，HercF，第 292 句 | siste properantem gradum | 停下你那匆匆的脚步 | 1 siste | 3 gradum |
| LLCT，test-s68 | et duas inter nos cartulas Adalpertum notarium scribere rogavimus. | 我们又请公证人阿达尔佩图斯为双方写两份文书 | 8 scribere | 5 cartulas |

第一句里 properantem 说的是脚步有多急，不能因为它最靠近 siste 就选它当宾语。第二句还出现了另一个动作 rogavimus“我们请求”。如果从“文书”一路向后找到句末，便会给“请求”配上一个本该和“写”搭配的宾语。读者懂得词义，也仍需辨明句子中的层次。

语料库里已经有人为这些关系做了标记。例如第二句第 5 个词的标注告诉我们，它直接依附于第 8 个词，关系名叫 [obj](https://universaldependencies.org/u/dep/obj.html)。这样用线将句中各词连到所依附的词上，可以画出一棵树。成批保存这种分析的语料库称为**树库**（treebank）。标注有明确的规则，也可能有分析分歧。

## 先写计数办法，再看结果

选用 Universal Dependencies 的两个拉丁语树库，固定在 **r2.16** 版，各取文件名末尾是 `-ud-test.conllu` 的那一份。这里的 test 是语料发布者划分的测试集。选它便于复算，不能据此认为这些句子是从所有拉丁语作品中随机抽出的。

1. 每句只读以整数编号的词。遇见标注恰为 `obj` 的词，就去查它所依附的那个词。
2. 若后者的词类恰为 `VERB`，记录这对词的位置。宾语编号小，记一次 OV。动词编号小，记一次 VO。
3. 再按宾语中心词的词类分开计数。普通名词标为 `NOUN`，代词标为 `PRON`。专名等其他词类只进入总数。
4. 同一句可以贡献零对、一对或几对。本次统计不要求句子写出主语，也不要求动词带有人称词尾。

回头看表，第一行是 VO，第二行是 OV。第二行的 scribere 是不定式，正好说明第四条会影响结果。若把“只数带人称的动词”当作下一次研究的问题，应保留本次的数字作为比较。

## 分开统计之后

| 测试集 | 宾语中心词 | OV | VO | OV 占两项之和 |
|---|---|---:|---:|---:|
| CIRCSE | 全部 | 581 | 446 | 56.6% |
| CIRCSE | 普通名词 | 405 | 402 | 50.2% |
| CIRCSE | 代词 | 102 | 12 | 89.5% |
| LLCT | 全部 | 508 | 231 | 68.7% |
| LLCT | 普通名词 | 333 | 221 | 60.1% |
| LLCT | 代词 | 171 | 4 | 97.7% |

第一份材料里，普通名词那一行只差三对。若有两对经校订从 OV 移到 VO，两者的大小关系就会翻转。代词那一行要翻转却难得多。只报第一行的 56.6%，读者看不见这个差别。

第二份材料在三个条件下，OV 比例都更高。有人或许想在两个百分数之间画一条时间线。先看材料的来历。第一份包含小塞涅卡的三部悲剧及塔西佗《日耳曼尼亚志》的文字，第二份来自公元 774 至 897 年的法律文书。写剧本要顾及诗律和人物，写契据则经常沿用成句。时代和文体一起变了，两个数字无法告诉我们各自贡献多少。

## 同一句式签了多少次名

在 LLCT 的 test-s68 和 test-s85 里，公证人的名字变了，cartulas 仍排第 5，scribere 仍排第 8。按上面的筛选条件，拼写恰为 cartulas 和 scribere 的动宾组合共出现 **43 次**，一律是 OV。算“当时的文书写了多少次这种顺序”，每次都值得记下。算“不同的句法选择有多少种”，这 43 次提供的信息很不均匀。

一个可以立即检验的想法是，第二份材料的 OV 优势都来自这一种套语。我们暂时拿掉这 43 对，再看总数的排序。即使算术表明这个想法解释不了全部差别，仍不能保证其他套语已经消失。抽掉一个已知因素，只能检验那个具体因素的作用。

## 研习与讲评

**练习一**　只看 CIRCSE 的普通名词与代词，合并后的 OV 比例是多少？为什么不能直接取 50.2% 和 89.5% 的平均值？

<details>
<summary>展开讲评</summary>

普通名词 807 对，代词只有 114 对。合并后应算 (405 + 102) ÷ (807 + 114)，即 507 ÷ 921，约为 55.0%。直接取两个百分数的平均值，相当于给两种词类相同的分量。那可以回答另一道题，例如假设两类在新选本中各占一半，预期的比例会是多少。全表第一行还含专名等词类，所以 55.0% 也不必和 56.6% 相同。

</details>

**练习二**　从 LLCT 的全部动宾对里去掉上述 43 对，计算 OV 的新比例。能否据此断言，古代拉丁语先倾向 VO，后来一律改成 OV？

<details>
<summary>展开讲评</summary>

分子和分母都要减去 43。新的比例为 465 ÷ 696，约 66.8%。单独拿掉这种组合，OV 依然较多。第一个样本原本已有 581 对 OV，第二个样本也仍有 231 对 VO。若要认真检验历时趋势，可以寻找几个时期同类文体的材料，并在每个时期分别统计名词和代词，另列同一文书模板造成的重复。

</details>

## 自己重算一遍

以下 Python 3 代码只从指定版本读取两份公开文件，在内存里计数。第一次运行需联网。不会保存或改写语料。数据每行的第 1、2、4、7、8 列依次是序号、原词、通用词类、所依附词的编号和关系名，详见 [CoNLL-U 格式说明](https://universaldependencies.org/format.html)。

```python
from collections import Counter
from urllib.request import urlopen
def sample(corpus):
    url = ("https://raw.githubusercontent.com/UniversalDependencies/"
           f"UD_Latin-{corpus}/r2.16/la_{corpus.lower()}-ud-test.conllu")
    data = urlopen(url, timeout=30).read().decode("utf-8")
    counts = Counter()
    for sent in data.strip().split("\n\n"):
        rows = [line.split("\t") for line in sent.splitlines()]
        words = {row[0]: row for row in rows if row[0].isdigit()}
        for row in words.values():
            if row[7] != "obj":
                continue
            head = words.get(row[6])
            if head is None or head[3] != "VERB":
                continue
            order = "OV" if int(row[0]) < int(head[0]) else "VO"
            counts["all", order] += 1
            if (row[1], head[1]) == ("cartulas", "scribere"):
                counts["formula", order] += 1
            if row[3] == "NOUN":
                counts["noun", order] += 1
            if row[3] == "PRON":
                counts["pronoun", order] += 1
    return counts

for name in ("CIRCSE", "LLCT"):
    result = sample(name)
    print(name, "cartulas / scribere",
          result["formula", "OV"], result["formula", "VO"])
    for group in ("all", "noun", "pronoun"):
        before, after = result[group, "OV"], result[group, "VO"]
        print(name, group, before, after, round(100 * before / (before + after), 1))
```

## 材料与许可

- [UD Latin CIRCSE，r2.16](https://github.com/UniversalDependencies/UD_Latin-CIRCSE/tree/r2.16) 由 Federica Iurescia、Federica Gamba、Flavio Massimiliano Cecchini、Francesco Mambrini、Giovanni Moretti、Marco Passarotti、Paolo Ruffolo 等贡献。首例可在[测试集](https://raw.githubusercontent.com/UniversalDependencies/UD_Latin-CIRCSE/r2.16/la_circse-ud-test.conllu)中搜索 `Latin_SenecaYounger_HercF_poetry-292`。
- [UD Latin LLCT，r2.16](https://github.com/UniversalDependencies/UD_Latin-LLCT/tree/r2.16) 的贡献者为 Timo Korkiakangas、Flavio Massimiliano Cecchini、Marco Passarotti。第二例可在[测试集](https://raw.githubusercontent.com/UniversalDependencies/UD_Latin-LLCT/r2.16/la_llct-ud-test.conllu)中搜索 `test-s68`。
- 两个树库采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。本节的例句、标注摘编与相应译注沿用该许可，保留原词序与拼写，删去无关字段，增加中文说明。统计为上述代码所得，原树库没有随书打包。

---

[上一单元 · 同一段奔跑的两种过去时](06-aspect.md)　·　[下一单元 · 从牲畜到财产，词义能证明多少](08-wealth.md)
