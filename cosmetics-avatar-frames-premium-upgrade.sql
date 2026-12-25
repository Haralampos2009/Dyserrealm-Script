-- Dyserrealm Script: premium artwork upgrade for the remaining 198 avatar frames.
-- Keeps anime-frame-001 (Sakura Dragon) and anime-frame-002 (Crimson Requiem) untouched.
-- Keeps cosmetic IDs, names, prices, ownership and equipped loadouts unchanged.
-- Updates only existing rows anime-frame-003 through anime-frame-200.
-- Safe to run more than once.

do $$
declare
  i integer;
  k integer;
  hue integer;
  c1 text;
  c2 text;
  c3 text;
  motif text;
  svg text;
  data_uri text;
  frame_id text;
begin
  for i in 3..200 loop
    k := i - 3;
    hue := (i * 31 + (i % 9) * 17) % 360;
    c1 := format('hsl(%s,88%%,68%%)', hue);
    c2 := format('hsl(%s,82%%,46%%)', (hue + 34) % 360);
    c3 := format('hsl(%s,96%%,88%%)', (hue + 178) % 360);

    motif := case (k % 16)
      when 0 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.1" stroke-linecap="round"><path d="M17 53 C8 34 17 14 36 13 C49 13 54 26 48 38 C44 47 34 49 29 42 C25 36 30 29 36 29"/><path d="M143 53 C152 34 143 14 124 13 C111 13 106 26 112 38 C116 47 126 49 131 42 C135 36 130 29 124 29"/><path d="M18 107 C8 126 17 146 36 147 C49 147 54 134 48 122 M142 107 C152 126 143 146 124 147 C111 147 106 134 112 122"/></g><g fill="'||c3||'"><circle cx="36" cy="13" r="3"/><circle cx="124" cy="13" r="3"/><circle cx="36" cy="147" r="3"/><circle cx="124" cy="147" r="3"/></g>';
      when 1 then
        '<g stroke="'||c1||'" stroke-width="2" fill="'||c2||'" fill-opacity=".26"><path d="M80 5 C67 19 63 31 80 43 C97 31 93 19 80 5Z"/><path d="M80 155 C67 141 63 129 80 117 C97 129 93 141 80 155Z"/><path d="M5 80 C19 67 31 63 43 80 C31 97 19 93 5 80Z"/><path d="M155 80 C141 67 129 63 117 80 C129 97 141 93 155 80Z"/></g><path d="M80 14 L85 29 L80 40 L75 29Z M80 120 L85 135 L80 146 L75 135Z" fill="'||c3||'"/>';
      when 2 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.3"><path d="M12 30 Q31 7 50 23 Q59 31 58 45 Q42 36 34 51 Q22 48 12 30Z M148 30 Q129 7 110 23 Q101 31 102 45 Q118 36 126 51 Q138 48 148 30Z"/><path d="M12 130 Q31 153 50 137 Q59 129 58 115 Q42 124 34 109 Q22 112 12 130Z M148 130 Q129 153 110 137 Q101 129 102 115 Q118 124 126 109 Q138 112 148 130Z"/></g><g fill="'||c3||'"><path d="M26 27 L34 39 L22 38Z"/><path d="M134 27 L126 39 L138 38Z"/><path d="M26 133 L34 121 L22 122Z"/><path d="M134 133 L126 121 L138 122Z"/></g>';
      when 3 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.5"><path d="M80 7 C67 22 48 17 42 32 C58 32 63 44 80 54 C97 44 102 32 118 32 C112 17 93 22 80 7Z"/><path d="M80 153 C67 138 48 143 42 128 C58 128 63 116 80 106 C97 116 102 128 118 128 C112 143 93 138 80 153Z"/></g><path d="M80 15 L86 30 L80 43 L74 30Z M80 117 L86 132 L80 145 L74 132Z" fill="'||c3||'" stroke="'||c2||'" stroke-width="1.5"/>';
      when 4 then
        '<g fill="'||c1||'" fill-opacity=".25" stroke="'||c1||'" stroke-width="2"><path d="M24 24 C12 9 2 24 13 38 C22 49 34 53 43 60 C51 43 39 29 24 24Z"/><path d="M136 24 C148 9 158 24 147 38 C138 49 126 53 117 60 C109 43 121 29 136 24Z"/><path d="M24 136 C12 151 2 136 13 122 C22 111 34 107 43 100 C51 117 39 131 24 136Z"/><path d="M136 136 C148 151 158 136 147 122 C138 111 126 107 117 100 C109 117 121 131 136 136Z"/></g><g fill="'||c3||'"><circle cx="24" cy="29" r="3"/><circle cx="136" cy="29" r="3"/><circle cx="24" cy="131" r="3"/><circle cx="136" cy="131" r="3"/></g>';
      when 5 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.4" stroke-linecap="round"><path d="M16 20 Q35 5 48 22 Q57 34 43 46 Q31 55 18 43 Q31 42 32 31 Q24 27 16 20Z"/><path d="M144 20 Q125 5 112 22 Q103 34 117 46 Q129 55 142 43 Q129 42 128 31 Q136 27 144 20Z"/><path d="M16 140 Q35 155 48 138 Q57 126 43 114 Q31 105 18 117 Q31 118 32 129 Q24 133 16 140Z"/><path d="M144 140 Q125 155 112 138 Q103 126 117 114 Q129 105 142 117 Q129 118 128 129 Q136 133 144 140Z"/></g>';
      when 6 then
        '<g stroke="'||c1||'" stroke-width="2" fill="'||c2||'" fill-opacity=".3"><path d="M80 6 L91 27 L114 14 L108 39 L139 49 L117 70 L148 80 L117 90 L139 111 L108 121 L114 146 L91 133 L80 154 L69 133 L46 146 L52 121 L21 111 L43 90 L12 80 L43 70 L21 49 L52 39 L46 14 L69 27Z"/></g><circle cx="80" cy="80" r="7" fill="'||c3||'" stroke="'||c1||'" stroke-width="2"/>';
      when 7 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.2"><path d="M10 58 Q20 31 43 39 Q55 43 57 60 Q42 53 35 68 Q21 70 10 58Z M150 58 Q140 31 117 39 Q105 43 103 60 Q118 53 125 68 Q139 70 150 58Z"/><path d="M10 102 Q20 129 43 121 Q55 117 57 100 Q42 107 35 92 Q21 90 10 102Z M150 102 Q140 129 117 121 Q105 117 103 100 Q118 107 125 92 Q139 90 150 102Z"/></g><path d="M27 48 L39 58 L25 62 M133 48 L121 58 L135 62 M27 112 L39 102 L25 98 M133 112 L121 102 L135 98" fill="none" stroke="'||c3||'" stroke-width="2"/>';
      when 8 then
        '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.4"><path d="M80 7 C72 18 72 26 80 33 C88 26 88 18 80 7Z"/><path d="M80 7 C63 16 54 15 53 28 C67 34 75 25 80 7Z"/><path d="M80 7 C97 16 106 15 107 28 C93 34 85 25 80 7Z"/></g><path d="M46 35 Q58 23 68 39 M114 35 Q102 23 92 39" fill="none" stroke="'||c2||'" stroke-width="3"/>';
      when 9 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.5"><path d="M15 16 L42 28 L34 49 L58 60 L42 80 L58 100 L34 111 L42 132 L15 144"/><path d="M145 16 L118 28 L126 49 L102 60 L118 80 L102 100 L126 111 L118 132 L145 144"/></g><g fill="'||c3||'"><path d="M42 22 L48 29 L42 36 L36 29Z"/><path d="M118 22 L124 29 L118 36 L112 29Z"/><path d="M42 124 L48 131 L42 138 L36 131Z"/><path d="M118 124 L124 131 L118 138 L112 131Z"/></g>';
      when 10 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.4"><path d="M80 8 Q92 25 111 19 Q104 38 126 48 Q107 58 133 80 Q107 102 126 112 Q104 122 111 141 Q92 135 80 152 Q68 135 49 141 Q56 122 34 112 Q53 102 27 80 Q53 58 34 48 Q56 38 49 19 Q68 25 80 8Z"/></g><g fill="'||c3||'"><circle cx="80" cy="20" r="4"/><circle cx="140" cy="80" r="4"/><circle cx="80" cy="140" r="4"/><circle cx="20" cy="80" r="4"/></g>';
      when 11 then
        '<g fill="'||c2||'" fill-opacity=".34" stroke="'||c1||'" stroke-width="2"><path d="M18 80 Q29 55 48 67 Q60 80 48 93 Q29 105 18 80Z"/><path d="M142 80 Q131 55 112 67 Q100 80 112 93 Q131 105 142 80Z"/></g><path d="M27 80 Q39 67 51 80 Q39 93 27 80 M133 80 Q121 67 109 80 Q121 93 133 80" fill="none" stroke="'||c3||'" stroke-width="2"/>';
      when 12 then
        '<g fill="none" stroke="'||c1||'" stroke-width="2.4"><path d="M16 38 Q34 12 54 31 Q62 43 51 57 Q35 47 26 62 Q14 55 16 38Z M144 38 Q126 12 106 31 Q98 43 109 57 Q125 47 134 62 Q146 55 144 38Z"/><path d="M16 122 Q34 148 54 129 Q62 117 51 103 Q35 113 26 98 Q14 105 16 122Z M144 122 Q126 148 106 129 Q98 117 109 103 Q125 113 134 98 Q146 105 144 122Z"/></g>';
      when 13 then
        '<g stroke="'||c1||'" stroke-width="2" fill="none"><path d="M80 7 C61 22 57 39 80 52 C103 39 99 22 80 7Z M80 153 C61 138 57 121 80 108 C103 121 99 138 80 153Z"/><path d="M7 80 C22 61 39 57 52 80 C39 103 22 99 7 80Z M153 80 C138 61 121 57 108 80 C121 103 138 99 153 80Z"/></g><circle cx="80" cy="80" r="5" fill="'||c3||'"/>';
      when 14 then
        '<g fill="'||c1||'" fill-opacity=".28" stroke="'||c1||'" stroke-width="2"><path d="M27 13 C10 13 8 34 28 44 C43 50 51 40 56 31 C47 17 38 12 27 13Z"/><path d="M133 13 C150 13 152 34 132 44 C117 50 109 40 104 31 C113 17 122 12 133 13Z"/><path d="M27 147 C10 147 8 126 28 116 C43 110 51 120 56 129 C47 143 38 148 27 147Z"/><path d="M133 147 C150 147 152 126 132 116 C117 110 109 120 104 129 C113 143 122 148 133 147Z"/></g>';
      else
        '<g fill="none" stroke="'||c1||'" stroke-width="2.4"><path d="M80 5 L91 24 L113 14 L108 37 L139 48 L117 68 L149 80 L117 92 L139 112 L108 123 L113 146 L91 136 L80 155 L69 136 L47 146 L52 123 L21 112 L43 92 L11 80 L43 68 L21 48 L52 37 L47 14 L69 24Z"/></g><path d="M80 15 L87 31 L80 44 L73 31Z M80 116 L87 132 L80 145 L73 132Z" fill="'||c3||'"/>';
    end;

    svg := '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 160 160">'
      || '<defs>'
      || '<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'||c3||'"/><stop offset=".22" stop-color="'||c1||'"/><stop offset=".52" stop-color="'||c2||'"/><stop offset=".78" stop-color="'||c3||'"/><stop offset="1" stop-color="'||c1||'"/></linearGradient>'
      || '<radialGradient id="shine"><stop stop-color="'||c3||'" stop-opacity=".8"/><stop offset="1" stop-color="'||c1||'" stop-opacity="0"/></radialGradient>'
      || '<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4"/></filter>'
      || '</defs>'
      -- transparent center; layered, beveled ornamental rings
      || '<circle cx="80" cy="80" r="73" fill="none" stroke="'||c1||'" stroke-width="10" opacity=".16" filter="url(#glow)"/>'
      || '<circle cx="80" cy="80" r="71" fill="none" stroke="url(#metal)" stroke-width="5.8"/>'
      || '<circle cx="80" cy="80" r="66.5" fill="none" stroke="'||c3||'" stroke-width="1.1" opacity=".95"/>'
      || '<circle cx="80" cy="80" r="62.5" fill="none" stroke="'||c2||'" stroke-width="1.3" stroke-dasharray="1.5 3.2"/>'
      || '<circle cx="80" cy="80" r="75" fill="none" stroke="'||c1||'" stroke-width="1.2" stroke-dasharray="12 5 2 5" opacity=".9"/>'
      -- engraved corner filigree
      || '<g fill="none" stroke="url(#metal)" stroke-width="1.5" stroke-linecap="round"><path d="M23 45 Q8 28 26 17 Q44 8 51 27 Q34 19 32 37 Q30 46 42 48 M137 45 Q152 28 134 17 Q116 8 109 27 Q126 19 128 37 Q130 46 118 48"/><path d="M23 115 Q8 132 26 143 Q44 152 51 133 Q34 141 32 123 Q30 114 42 112 M137 115 Q152 132 134 143 Q116 152 109 133 Q126 141 128 123 Q130 114 118 112"/></g>'
      || motif
      -- four faceted gemstones and tiny rivets
      || '<g stroke="'||c3||'" stroke-width="1"><path d="M80 3 L86 10 L80 17 L74 10Z" fill="'||c1||'"/><path d="M157 80 L150 86 L143 80 L150 74Z" fill="'||c1||'"/><path d="M80 157 L74 150 L80 143 L86 150Z" fill="'||c1||'"/><path d="M3 80 L10 74 L17 80 L10 86Z" fill="'||c1||'"/></g>'
      || '<g fill="'||c3||'"><circle cx="26" cy="26" r="1.7"/><circle cx="134" cy="26" r="1.7"/><circle cx="26" cy="134" r="1.7"/><circle cx="134" cy="134" r="1.7"/></g>'
      || '</svg>';

    data_uri := 'data:image/svg+xml;base64,' || replace(encode(convert_to(svg,'UTF8'),'base64'), E'\n', '');
    frame_id := 'anime-frame-' || lpad(i::text,3,'0');

    update public.realm_cosmetics
       set image_url = data_uri,
           style_key = 'premium-frame-' || lpad(i::text,3,'0'),
           description = 'Premium illustrated avatar frame with layered metallic bevels, engraved filigree, faceted accents and a unique ornamental motif.',
           active = true
     where id = frame_id;
  end loop;
end $$;
