# 了凡四训

首页提供「读原文」与「跟着读」两个入口。`/original/` 连排四篇，`/lesson1.html` 至 `/lesson4.html` 保留单篇原文。原文左上角的目录可跳转到四篇、卷首或首页。手机向上回滚或轻点正文可唤回目录。通读页支持一个本机段落书签。保留段落顺序和课号可避免书签失效。旧的学习地址转到各篇第一课。

`_reading/01.md` 至 `42.md` 按顺序存放原文和讲解。原文只取自 passages，focus 必须逐字出现在本课中。question 引入这一课，words 和 craft 帮助读者理解原句与行文，response 回答开头的问题，meaning 和 reason 用于延伸思考。请保留课号和已有链接。

用 Ruby 3.3 和 Bundler 运行以下命令。

```sh
bundle install
bundle exec jekyll build
bundle exec ruby test/reading.rb
bundle exec jekyll serve
```

## 电子书与墨水屏

扉页、原文目录和跟读页可切换墨水屏模式，偏好保存在本机。屏幕底部的上一屏、下一屏或左右方向键按可视高度翻动，保留少量上下文。无脚本时仍可通读、跟读及下载。

每次 Jekyll 构建结束后，`_plugins/ebooks.rb` 读取课程和 `_covers` 下的封面、样式，生成 `_site/books/original.epub` 和 `_site/books/guided.epub`。本地使用 `bundle exec ruby test/ebooks.rb` 比对网页正文、目录与讲解。发布工作流另用 EPUBCheck 校验。使用正常的 Jekyll 构建，安全模式会禁用本地插件。

GitHub Pages 从 main 分支直接构建时依赖 `books/` 里的两份 EPUB。修改课程、答案、封面或电子书生成逻辑后，请在构建后运行 `cp _site/books/*.epub books/`，再运行电子书测试并一起提交。精读版书末的参考答案取自每课的 `answer` 字段。
