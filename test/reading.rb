# Run after bundle exec jekyll build with the default baseurl.
require "nokogiri"
require "json"

def page(path)
  Nokogiri::HTML5(File.read("_site/#{path}"))
end

links = page("reading/index.html").css(".lesson-row").map { |a| a["href"] }
abort "目录缺课或顺序不符" unless links == (1..42).map { |i| format("/reading/%02d/", i) }
used = []
[49, 16, 80, 25].each_with_index do |count, index|
  name = "lesson#{index+1}"
  original = page("#{name}.html")
  passages = original.css(".study-passage")
  abort "#{name} 段数不符" unless original.css(".study-passage > p").length == count
  abort "译注丢失" if index.zero? && original.css(".anno-trigger").length != 2
  modules = JSON.parse(File.read("_data/lessons/#{name}.json")).fetch("modules")
  learn = page("learn/#{name}.html")
  targets = modules.flat_map do |mod|
    anchors = learn.css("[data-reading-module='#{mod['id']}'] a")
    abort "#{name} #{mod['id']} 无精读" if anchors.empty?
    anchors.map { |a| a["href"] }
  end
  sections = passages.map do |part|
    href = part.at_css(".study-aside a")["href"]
    doc = page("#{href}index.html")
    abort href unless doc.css(".notes details p").size == 4
    abort href unless doc.at_css("#source a")["href"] == "/#{name}.html##{part['id']}"
    abort href unless links.include?(doc.at_css(".compare a")["href"])
    part.css(".anno-trigger, .anno-pop").remove
    abort href unless part.xpath("./p").map(&:text) == doc.css("#source p").map(&:text)
    href
  end
  abort "#{name} 模块覆盖不全" unless targets.uniq.sort == sections.sort
  used.concat(sections)
end
abort "课次顺序异常" unless used == links
puts "四篇、170 段、42 课、168 条解读及学习模块链接检查通过"
