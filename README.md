# 了凡四训

首页提供「读原文」与「跟着读」两个入口。`/original/` 连排四篇，`/lesson1.html` 至 `/lesson4.html` 保留单篇原文。正文页仅呈现篇名与正文，使用浏览器返回。旧的学习地址转到各篇第一课。

`_reading/01.md` 至 `42.md` 按顺序存放原文和讲解。原文只取自 passages，focus 必须逐字出现在本课中。question 引入这一课，words 和 craft 帮助读者理解原句与行文，response 回答开头的问题，meaning 和 reason 用于延伸思考。请保留课号和已有链接。

用 Ruby 3.3 和 Bundler 运行以下命令。

```sh
bundle install
bundle exec jekyll build
bundle exec ruby test/reading.rb
bundle exec jekyll serve
```
