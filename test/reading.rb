# Run after bundle exec jekyll build with the default baseurl.
require "nokogiri"

def page(path)
  Nokogiri::HTML5(File.read("_site/#{path}"))
end

def original(path)
  body = page(path).at_css("body")
  extras = body.at_css("main").css("*").map(&:name).uniq - %w[main section h1 h2 p]
  abort "#{path} 出现非原文元素 #{extras}" unless extras.empty?
  body
end

book = original("original/index.html")
abort "章节目录不符" unless book.css(".book-nav .part").map { |a| a["href"] } == (1..4).map { |i| "#chapter-#{i}" }
ids = book.css("main p").map { |p| p["id"] }
abort "书签段落缺少唯一标识" unless ids.uniq.size == 170 && !ids.include?(nil)
abort "篇名缺失" unless book.css("h2").map(&:text) == %w[立命之学 改过之法 积善之方 谦德之效]
[49, 16, 80, 25].each_with_index do |count, i|
  chapter = original("lesson#{i+1}.html")
  lines = book.css("#chapter-#{i+1} p").map(&:text)
  abort "单篇与通读不符" unless lines.size == count && chapter.css("p").map(&:text) == lines
  first = [1, 11, 17, 37][i]
  abort "旧链接错误" unless page("learn/lesson#{i+1}.html").at_css("a")["href"] == format("/reading/%02d/", first)
end

links = page("reading/index.html").css(".lesson-row").map { |a| a["href"] }
abort "目录有误" unless links == (1..42).map { |i| format("/reading/%02d/", i) }
lines = links.each_with_index.flat_map do |url, i|
  doc = page("#{url}index.html")
  text = doc.css(".passage p").map(&:text)
  abort url unless doc.at_css(".context")["href"] == "/original/#passage-#{i+1}"
  abort url unless book.at_css("#passage-#{i+1}").text == text.first
  abort url unless text.join.include?(doc.at_css("blockquote").text)
  abort url unless doc.css(".walk p").size == 3
  reflection = doc.at_css("article > .reflection")
  abort url unless reflection&.at_css("h2")&.text == "再想一步"
  abort url unless doc.css(".reflection > p").size == 2
  answer = reflection.at_css("details")
  abort url unless answer && !answer.key?("open") && answer.at_css("summary")&.text == "参考答案"
  abort url if answer.at_css("p")&.text.to_s.strip.empty?
  abort url unless doc.css(".turn a").last["href"] == (links[i+1] || "/reading/")
  text
end
abort "课程原文遗漏或顺序错误" unless lines == book.css("p").map(&:text)
puts "原文与四篇、42 课及旧链接检查通过"
