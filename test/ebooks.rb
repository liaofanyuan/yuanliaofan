require "nokogiri"
require "zip"

def document(zip, name)
  Nokogiri::XML(zip.read(name)) { |cfg| cfg.strict.nonet }.remove_namespaces!
end

def web(path)
  Nokogiri::HTML5(File.read("_site/#{path}/index.html"))
end

source = web("original").css("main p").map(&:text)
%w[original guided].each do |edition|
  guided = edition == "guided"
  Zip::File.open("_site/books/#{edition}.epub") do |zip|
    Zip::File.open("books/#{edition}.epub") do |published|
      # The modification timestamp in book.opf changes on every build.
      zip.entries.each do |entry|
        next if entry.name == "book.opf"
        abort "请更新 books/#{edition}.epub（#{entry.name}）" unless published.read(entry.name) == zip.read(entry.name)
      end
    end
    first = zip.entries.first
    abort "封装错误" unless first.name == "mimetype" && first.compression_method == 0
    toc = document(zip, "nav.xhtml").css("a").map { |a| a["href"] }
    abort "目录错误" unless toc.uniq.size == (guided ? 43 : 4)
    opf = document(zip, "book.opf")
    spine = opf.css("spine itemref").drop(2).map { |r| r["idref"] + ".xhtml" }
    abort "阅读顺序错误" unless toc == spine
    lessons = toc
    if guided
      abort "书末缺少参考答案" unless toc.last == "answers.xhtml"
      answers = document(zip, toc.last).css("section")
      lessons = toc[0...-1]
      abort "答案数量错误" unless answers.size == lessons.size
    end
    text = lessons.each_with_index.flat_map do |file, index|
      doc = document(zip, file)
      if guided
        lesson = web(format("reading/%02d", index + 1))
        answer = answers[index]
        target = "answer-#{index+1}"
        abort "第 #{index+1} 课答案链接错误" unless answer["id"] == target &&
          doc.at_css("a")["href"] == "answers.xhtml##{target}"
        abort "第 #{index+1} 课返回链接错误" unless answer.at_css("a")["href"] == "#{file}#reflection" &&
          doc.at_css("h2#reflection")&.text == "再想一步"
        abort "第 #{index+1} 课答案不符" unless answer.at_css("h2").text == doc.at_css("h1").text &&
          answer.at_css("p").text == lesson.at_css(".reflection details p").text
        notes = lesson.css(".lead, .walk p, .walk blockquote, .reflection > p").map(&:text)
        abort "第 #{index+1} 课内容不符" unless doc.css("body > p, blockquote p").map(&:text) == notes
      end
      doc.css("div.source p, div.text p").map(&:text)
    end
    abort "原文与网站不符" unless text == source
    puts "#{edition} · #{toc.size} 项目录，#{text.size} 段原文"
  end
end
