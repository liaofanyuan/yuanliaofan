# Each build writes two standalone EPUB 3 books from the same records as the site.
require "cgi"
require "time"
require "zip"

class LiaofanBook
  def initialize(site, edition)
    @site = site
    @edition = edition
    @guided = edition == "guided"
    @title = "了凡四训 · " + (@guided ? "精读版" : "原文版")
    @pages = {}
    @lessons = site.collections.fetch("reading").docs.map(&:data).sort_by { |d| d.fetch("number") }
    @chapters = site.data.fetch("chapters")
  end

  def escape(value)
    CGI.escapeHTML(value)
  end

  def xhtml(title, body)
    <<~XML
      <?xml version="1.0" encoding="utf-8"?>
      <html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="zh-CN" xml:lang="zh-CN">
      <head><title>#{escape(title)}</title><link href="style.css" rel="stylesheet" type="text/css"/></head>
      <body>#{body}</body></html>
    XML
  end

  def paragraphs(strings)
    strings.map { |s| "<p>#{escape(s)}</p>" }.join("\n")
  end

  def add_page(id, title, html)
    @pages[id] = xhtml(title, html)
    %(<li><a href="#{id}.xhtml">#{escape(title)}</a></li>)
  end

  def lesson_title(entry)
    "第 #{entry.fetch('number')} 课　#{entry.fetch('title')}"
  end

  def lesson(entry, chapter)
    number = entry.fetch("number")
    title = lesson_title(entry)
    body = <<~HTML
      <div class="part">#{escape(chapter)}</div>
      <h1>#{escape(title)}</h1>
      <p>#{escape(entry.fetch('question'))}</p>
      <div class="source">#{paragraphs(entry.fetch("passages"))}</div>
      <h2>我们一起读</h2>
      #{paragraphs(entry.fetch_values("words", "craft"))}
      <blockquote><p>#{escape(entry.fetch("focus"))}</p></blockquote>
      <p>#{escape(entry.fetch("response"))}</p>
      <h2 id="reflection">再想一步</h2>
      #{paragraphs(entry.fetch_values("meaning", "reason"))}
      <div><a href="answers.xhtml#answer-#{number}">查看参考答案</a></div>
    HTML
    add_page("lesson#{number}", title, body)
  end

  def answers
    sections = @lessons.map do |entry|
      number = entry.fetch("number")
      <<~HTML
        <section id="answer-#{number}">
          <h2>#{escape(lesson_title(entry))}</h2>
          <p>#{escape(entry.fetch("answer"))}</p>
          <a href="lesson#{number}.xhtml#reflection">返回第 #{number} 课「再想一步」</a>
        </section>
      HTML
    end
    add_page("answers", "参考答案", "<h1>参考答案</h1>#{sections.join}")
  end

  def contents
    links = @chapters.each_with_index.map do |chapter, index|
      entries = @lessons.select { |d| d.fetch("chapter") == index + 1 }
      title = chapter.fetch("title")
      if @guided
        items = entries.map { |entry| lesson(entry, title) }.join
        "<li><span>#{escape(title)}</span><ol>#{items}</ol></li>"
      else
        lines = entries.flat_map { |entry| entry.fetch("passages") }
        add_page("part#{index + 1}", title, %(<h1>#{escape(title)}</h1><div class="text">#{paragraphs(lines)}</div>))
      end
    end
    links << answers if @guided
    xhtml("目录", %(<nav epub:type="toc"><h1>目录</h1><ol>#{links.join}</ol></nav>))
  end

  def package
    modified = @site.time.getutc.iso8601
    <<~XML
      <?xml version="1.0" encoding="utf-8"?>
      <package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="zh-CN">
        <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
          <dc:identifier id="book-id">https://yuanliaofan.com/books/#{@edition}.epub</dc:identifier>
          <dc:title>#{escape(@title)}</dc:title>
          <dc:language>zh-CN</dc:language>
          <dc:creator>袁了凡</dc:creator>
          #{@guided ? '<dc:contributor>yuanliaofan.com 精读讲解</dc:contributor>' : ''}
          <meta property="dcterms:modified">#{modified}</meta>
        </metadata>
        <manifest>
          <item id="image" properties="cover-image" href="cover.jpg" media-type="image/jpeg"/>
          <item id="css" href="style.css" media-type="text/css"/>
          <item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>
          <item id="toc" properties="nav" href="nav.xhtml" media-type="application/xhtml+xml"/>
          #{@pages.keys.map { |id| %(<item id="#{id}" href="#{id}.xhtml" media-type="application/xhtml+xml"/>) }.join}
        </manifest>
        <spine>
          <itemref idref="cover"/><itemref idref="toc"/>
          #{@pages.keys.map { |id| %(<itemref idref="#{id}"/>) }.join}
        </spine>
      </package>
    XML
  end

  def write
    toc = contents
    path = @site.in_dest_dir("books", "#{@edition}.epub")
    FileUtils.mkdir_p(File.dirname(path))
    Zip::OutputStream.open(path) do |zip|
      zip.put_next_entry("mimetype", nil, nil, Zip::Entry::STORED)
      zip.write("application/epub+zip")
      files = {
        "META-INF/container.xml" => '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
        "book.opf" => package,
        "cover.jpg" => File.binread(@site.in_source_dir("_covers", "#{@edition}.jpg")),
        "cover.xhtml" => xhtml(@title, %(<div class="cover"><img src="cover.jpg" alt="#{escape(@title)}"/></div>)),
        "style.css" => File.read(@site.in_source_dir("_covers", "book.css")),
        "nav.xhtml" => toc
      }
      @pages.each { |id, html| files["#{id}.xhtml"] = html }
      files.each do |name, body|
        zip.put_next_entry(name)
        zip.write(body)
      end
    end
  end
end

Jekyll::Hooks.register :site, :post_write do |site|
  %w[original guided].each { |edition| LiaofanBook.new(site, edition).write }
end
