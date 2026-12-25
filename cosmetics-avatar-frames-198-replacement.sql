-- Dyserrealm Script: replace artwork for the remaining 198 avatar frames.
-- Keeps the first two illustrated frames (anime-frame-001 and anime-frame-002) untouched.
-- Keeps IDs, names, prices, ownership and equipped loadouts unchanged.
-- Safe to run repeatedly. Updates only existing rows anime-frame-003 ... anime-frame-200.

do $$
declare
  i integer;
  n integer;
  hue integer;
  c1 text;
  c2 text;
  c3 text;
  motif text;
  svg text;
  data_uri text;
  frame_id text;
  frame_name text;
begin
  for i in 3..200 loop
    n := i - 3;
    hue := (i * 29 + (i % 7) * 13) % 360;
    c1 := format('hsl(%s,95%%,72%%)', hue);
    c2 := format('hsl(%s,90%%,57%%)', (hue + 42) % 360);
    c3 := format('hsl(%s,92%%,86%%)', (hue + 185) % 360);

    -- Twenty distinct illustrated ornament families, rotated through the catalog.
    motif := case (n % 20)
      when 0 then '<path d="M80 5 C58 19 43 9 28 20 C45 37 47 50 30 63 C51 65 64 58 80 43 C96 58 109 65 130 63 C113 50 115 37 132 20 C117 9 102 19 80 5Z" fill="'||c1||'" fill-opacity=".28" stroke="'||c1||'" stroke-width="3"/><path d="M38 26 Q52 28 58 43 M122 26 Q108 28 102 43" fill="none" stroke="'||c3||'" stroke-width="2"/>'
      when 1 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M17 56 Q2 30 24 12 Q43 27 42 51 Q55 24 70 34 Q72 52 51 66"/><path d="M143 56 Q158 30 136 12 Q117 27 118 51 Q105 24 90 34 Q88 52 109 66"/></g><path d="M24 19 L42 47 M136 19 L118 47" stroke="'||c3||'" stroke-width="2"/>'
      when 2 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.5"><path d="M80 5 L88 25 L109 14 L101 36 L126 42 L105 58 L117 79 L94 83 L80 108 L66 83 L43 79 L55 58 L34 42 L59 36 L51 14 L72 25Z"/></g><circle cx="80" cy="34" r="7" fill="'||c2||'"/>'
      when 3 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M15 30 Q35 5 54 28 Q62 43 80 24 Q98 43 106 28 Q125 5 145 30"/><path d="M15 130 Q35 155 54 132 Q62 117 80 136 Q98 117 106 132 Q125 155 145 130"/></g><g fill="'||c3||'"><path d="M80 7 Q69 19 80 31 Q91 19 80 7Z"/><path d="M80 129 Q69 141 80 153 Q91 141 80 129Z"/></g>'
      when 4 then '<g fill="'||c1||'" fill-opacity=".35" stroke="'||c1||'" stroke-width="2"><path d="M27 27 C8 13 5 39 28 51 C51 39 48 13 27 27Z"/><path d="M133 27 C152 13 155 39 132 51 C109 39 112 13 133 27Z"/><path d="M27 133 C8 147 5 121 28 109 C51 121 48 147 27 133Z"/><path d="M133 133 C152 147 155 121 132 109 C109 121 112 147 133 133Z"/></g>'
      when 5 then '<path d="M80 7 L91 30 L116 17 L108 43 L143 55 L116 73 L145 91 L109 103 L118 137 L91 124 L80 153 L69 124 L42 137 L51 103 L15 91 L44 73 L17 55 L52 43 L44 17 L69 30Z" fill="none" stroke="'||c1||'" stroke-width="3"/><path d="M80 13 L80 29 M80 131 L80 147" stroke="'||c3||'" stroke-width="3"/>'
      when 6 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M12 80 Q29 49 48 68 Q59 80 48 92 Q29 111 12 80Z M148 80 Q131 49 112 68 Q101 80 112 92 Q131 111 148 80Z"/><path d="M21 80 Q34 69 44 80 Q34 91 21 80Z M139 80 Q126 69 116 80 Q126 91 139 80Z"/></g><circle cx="32" cy="80" r="4" fill="'||c3||'"/><circle cx="128" cy="80" r="4" fill="'||c3||'"/>'
      when 7 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.5"><path d="M80 4 C64 20 64 31 80 40 C96 31 96 20 80 4Z"/><path d="M80 4 C56 15 43 12 42 31 C60 39 72 27 80 4Z"/><path d="M80 4 C104 15 117 12 118 31 C100 39 88 27 80 4Z"/></g><path d="M37 39 Q51 27 63 42 M123 39 Q109 27 97 42" fill="none" stroke="'||c2||'" stroke-width="3"/>'
      when 8 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M22 18 Q43 29 40 51 Q25 47 17 34 M138 18 Q117 29 120 51 Q135 47 143 34"/><path d="M17 126 Q40 111 43 91 Q23 96 17 126 M143 126 Q120 111 117 91 Q137 96 143 126"/></g><g fill="'||c3||'"><circle cx="24" cy="28" r="4"/><circle cx="136" cy="28" r="4"/><circle cx="24" cy="132" r="4"/><circle cx="136" cy="132" r="4"/></g>'
      when 9 then '<path d="M80 7 L88 23 L106 17 L101 35 L121 43 L105 57 L119 74 L99 82 L105 103 L86 99 L80 119 L74 99 L55 103 L61 82 L41 74 L55 57 L39 43 L59 35 L54 17 L72 23Z" fill="'||c2||'" fill-opacity=".35" stroke="'||c1||'" stroke-width="3"/><circle cx="80" cy="63" r="8" fill="'||c3||'"/>'
      when 10 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M12 48 Q37 4 64 36 Q49 42 43 58 Q27 48 12 48Z M148 48 Q123 4 96 36 Q111 42 117 58 Q133 48 148 48Z"/><path d="M12 112 Q37 156 64 124 Q49 118 43 102 Q27 112 12 112Z M148 112 Q123 156 96 124 Q111 118 117 102 Q133 112 148 112Z"/></g>'
      when 11 then '<g fill="'||c1||'" fill-opacity=".4" stroke="'||c3||'" stroke-width="2"><path d="M80 8 C65 27 66 40 80 47 C94 40 95 27 80 8Z"/><path d="M80 152 C65 133 66 120 80 113 C94 120 95 133 80 152Z"/><path d="M8 80 C27 65 40 66 47 80 C40 94 27 95 8 80Z"/><path d="M152 80 C133 65 120 66 113 80 C120 94 133 95 152 80Z"/></g>'
      when 12 then '<path d="M25 42 Q9 18 31 10 Q49 17 48 39 Q61 18 73 32 Q73 51 52 59 M135 42 Q151 18 129 10 Q111 17 112 39 Q99 18 87 32 Q87 51 108 59" fill="none" stroke="'||c1||'" stroke-width="4"/><path d="M31 17 Q39 26 42 39 M129 17 Q121 26 118 39" stroke="'||c3||'" stroke-width="2" fill="none"/>'
      when 13 then '<g fill="none" stroke="'||c1||'" stroke-width="2.5"><path d="M18 18 L43 29 L34 52 L58 61 L43 80 L58 99 L34 108 L43 131 L18 142"/><path d="M142 18 L117 29 L126 52 L102 61 L117 80 L102 99 L126 108 L117 131 L142 142"/></g><g fill="'||c3||'"><circle cx="43" cy="29" r="3"/><circle cx="117" cy="29" r="3"/><circle cx="43" cy="131" r="3"/><circle cx="117" cy="131" r="3"/></g>'
      when 14 then '<path d="M80 5 Q94 24 116 16 Q108 39 136 48 Q113 61 143 80 Q113 99 136 112 Q108 121 116 144 Q94 136 80 155 Q66 136 44 144 Q52 121 24 112 Q47 99 17 80 Q47 61 24 48 Q52 39 44 16 Q66 24 80 5Z" fill="none" stroke="'||c1||'" stroke-width="3"/><path d="M80 18 L86 32 L80 45 L74 32Z" fill="'||c3||'"/>'
      when 15 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.5"><path d="M18 80 Q31 53 48 69 Q56 80 48 91 Q31 107 18 80Z"/><path d="M142 80 Q129 53 112 69 Q104 80 112 91 Q129 107 142 80Z"/></g><path d="M29 80 Q40 69 49 80 Q40 91 29 80 M131 80 Q120 69 111 80 Q120 91 131 80" fill="none" stroke="'||c2||'" stroke-width="2"/>'
      when 16 then '<path d="M80 7 C69 23 54 25 48 43 C65 41 72 52 80 64 C88 52 95 41 112 43 C106 25 91 23 80 7Z" fill="'||c1||'" fill-opacity=".35" stroke="'||c1||'" stroke-width="3"/><path d="M80 96 C67 110 58 122 58 139 Q80 130 102 139 C102 122 93 110 80 96Z" fill="'||c2||'" fill-opacity=".3" stroke="'||c3||'" stroke-width="2"/>'
      when 17 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M18 34 Q40 10 60 34 Q49 43 42 58 Q29 43 18 34Z M142 34 Q120 10 100 34 Q111 43 118 58 Q131 43 142 34Z"/><path d="M18 126 Q40 150 60 126 Q49 117 42 102 Q29 117 18 126Z M142 126 Q120 150 100 126 Q111 117 118 102 Q131 117 142 126Z"/></g><path d="M80 9 L86 25 L80 39 L74 25Z M80 121 L86 137 L80 151 L74 137Z" fill="'||c3||'"/>'
      when 18 then '<g stroke="'||c1||'" stroke-width="2.5" fill="none"><path d="M27 12 Q55 28 45 51 Q29 45 19 31 Q21 20 27 12Z M133 12 Q105 28 115 51 Q131 45 141 31 Q139 20 133 12Z"/><path d="M27 148 Q55 132 45 109 Q29 115 19 129 Q21 140 27 148Z M133 148 Q105 132 115 109 Q131 115 141 129 Q139 140 133 148Z"/></g><g fill="'||c3||'"><circle cx="27" cy="27" r="4"/><circle cx="133" cy="27" r="4"/><circle cx="27" cy="133" r="4"/><circle cx="133" cy="133" r="4"/></g>'
      else '<path d="M80 5 L92 27 L116 13 L108 39 L145 52 L117 72 L148 91 L111 104 L120 139 L91 126 L80 155 L69 126 L40 139 L49 104 L12 91 L43 72 L15 52 L52 39 L44 13 L68 27Z" fill="none" stroke="'||c1||'" stroke-width="3"/><circle cx="80" cy="80" r="5" fill="'||c3||'"/>'
    end;

    svg := '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 160 160"><defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'||c3||'"/><stop offset=".48" stop-color="'||c1||'"/><stop offset="1" stop-color="'||c2||'"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="3"/></filter></defs>'
      || '<circle cx="80" cy="80" r="73" fill="none" stroke="'||c1||'" stroke-width="9" opacity=".18" filter="url(#soft)"/>'
      || '<circle cx="80" cy="80" r="70" fill="none" stroke="url(#rim)" stroke-width="5"/>'
      || '<circle cx="80" cy="80" r="64" fill="none" stroke="'||c3||'" stroke-width="1.5" stroke-dasharray="'||(case when i%2=0 then '2 4' else '7 4 1 4' end)||'" opacity=".95"/>'
      || '<path d="M80 7 Q94 20 109 11 L105 27 Q125 28 139 44 L124 51 Q143 67 151 80 Q143 93 124 109 L139 116 Q125 132 105 133 L109 149 Q94 140 80 153 Q66 140 51 149 L55 133 Q35 132 21 116 L36 109 Q17 93 9 80 Q17 67 36 51 L21 44 Q35 28 55 27 L51 11 Q66 20 80 7Z" fill="none" stroke="url(#rim)" stroke-width="2.4"/>'
      || motif
      || '<g fill="'||c3||'"><circle cx="80" cy="9" r="2.5"/><circle cx="151" cy="80" r="2.5"/><circle cx="80" cy="151" r="2.5"/><circle cx="9" cy="80" r="2.5"/></g></svg>';

    data_uri := 'data:image/svg+xml;base64,' || replace(encode(convert_to(svg,'UTF8'),'base64'), E'\n', '');
    frame_id := 'anime-frame-' || lpad(i::text,3,'0');

    update public.realm_cosmetics
       set image_url = data_uri,
           style_key = 'frame-illustrated-' || lpad(i::text,3,'0'),
           description = 'Original illustrated fantasy avatar frame with a distinct ornamental motif, layered metallic edging and luminous accents.',
           active = true
     where id = frame_id;
  end loop;
end $$;
