-- Dyserrealm Script: refresh the 200 avatar frames with visibly varied original artwork.
-- Run this once in Supabase SQL Editor. Safe to run again.
-- Keeps existing cosmetic IDs, ownership and equipped frames unchanged.

do $$
declare
  i integer;
  hue integer;
  c1 text;
  c2 text;
  c3 text;
  motif text;
  svg text;
  data_uri text;
  frame_id text;
begin
  for i in 1..200 loop
    hue := (i * 47) % 360;
    c1 := format('hsl(%s,92%%,72%%)', hue);
    c2 := format('hsl(%s,88%%,54%%)', (hue + 48) % 360);
    c3 := format('hsl(%s,85%%,84%%)', (hue + 180) % 360);

    motif := case (i % 10)
      when 0 then '<path d="M47 29 Q27 2 17 10 Q16 34 43 48 M113 29 Q133 2 143 10 Q144 34 117 48" fill="none" stroke="'||c1||'" stroke-width="5" stroke-linecap="round"/><path d="M25 19 Q35 22 42 39 M135 19 Q125 22 118 39" fill="none" stroke="'||c3||'" stroke-width="2"/>'
      when 1 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.5"><path d="M80 5 C69 17 69 25 80 31 C91 25 91 17 80 5Z"/><path d="M80 5 C68 15 57 13 55 25 C68 31 76 23 80 5Z"/><path d="M80 5 C92 15 103 13 105 25 C92 31 84 23 80 5Z"/></g><path d="M45 31 Q55 17 65 29 M115 31 Q105 17 95 29" fill="none" stroke="'||c2||'" stroke-width="3"/>'
      when 2 then '<path d="M33 42 Q15 18 31 8 Q48 17 49 37 M127 42 Q145 18 129 8 Q112 17 111 37" fill="none" stroke="'||c1||'" stroke-width="5"/><path d="M30 15 L45 31 M130 15 L115 31" stroke="'||c3||'" stroke-width="2"/>'
      when 3 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M80 5 L87 22 L105 15 L98 33 L117 39 L99 49 L108 67"/><path d="M80 5 L73 22 L55 15 L62 33 L43 39 L61 49 L52 67"/></g><g fill="'||c3||'"><circle cx="80" cy="12" r="4"/><circle cx="42" cy="40" r="3"/><circle cx="118" cy="40" r="3"/></g>'
      when 4 then '<path d="M27 54 Q7 34 24 18 Q43 25 43 48 Q57 27 68 39 Q68 57 49 65 M133 54 Q153 34 136 18 Q117 25 117 48 Q103 27 92 39 Q92 57 111 65" fill="'||c2||'" fill-opacity=".25" stroke="'||c1||'" stroke-width="3"/>'
      when 5 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1.5"><path d="M22 80 C10 68 17 54 29 59 C41 54 48 68 36 80 L29 88Z"/><path d="M138 80 C150 68 143 54 131 59 C119 54 112 68 124 80 L131 88Z"/></g><path d="M29 64 Q29 74 35 78 M131 64 Q131 74 125 78" fill="none" stroke="'||c3||'" stroke-width="2"/>'
      when 6 then '<path d="M48 20 Q80 -2 112 20 L103 35 Q80 22 57 35Z" fill="'||c1||'" stroke="'||c3||'" stroke-width="2"/><circle cx="80" cy="19" r="7" fill="'||c2||'" stroke="'||c3||'" stroke-width="2"/>'
      when 7 then '<g fill="none" stroke="'||c1||'" stroke-width="3"><path d="M15 80 Q35 65 48 80 Q35 95 15 80Z M145 80 Q125 65 112 80 Q125 95 145 80Z"/><path d="M20 80 L43 80 M140 80 L117 80"/></g><circle cx="28" cy="80" r="3" fill="'||c3||'"/><circle cx="132" cy="80" r="3" fill="'||c3||'"/>'
      when 8 then '<g fill="'||c1||'" stroke="'||c3||'" stroke-width="1"><path d="M44 28 Q30 12 20 24 Q23 40 44 43 Q65 40 68 24 Q58 12 44 28Z"/><path d="M116 28 Q130 12 140 24 Q137 40 116 43 Q95 40 92 24 Q102 12 116 28Z"/></g>'
      else '<path d="M80 3 L89 25 L112 13 L105 37 L132 42 L110 58 L128 80 L105 102 L112 127 L89 115 L80 157 L71 115 L48 127 L55 102 L28 80 L50 58 L28 42 L55 37 L48 13 L71 25Z" fill="none" stroke="'||c1||'" stroke-width="2.5"/>'
    end;

    svg := '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'||c1||'"/><stop offset=".52" stop-color="'||c2||'"/><stop offset="1" stop-color="'||c3||'"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3"/></filter></defs>'
      || '<circle cx="80" cy="80" r="72" fill="none" stroke="'||c1||'" stroke-width="10" opacity=".18" filter="url(#glow)"/>'
      || '<circle cx="80" cy="80" r="69" fill="none" stroke="url(#g)" stroke-width="'||(case when i%3=0 then 8 else 5 end)||'"/>'
      || '<circle cx="80" cy="80" r="61" fill="none" stroke="'||c3||'" stroke-width="1.5" stroke-dasharray="'||(case when i%2=0 then '2 5' else '8 4 1 4' end)||'" opacity=".9"/>'
      || '<path d="M80 8 Q92 22 108 12 Q108 29 126 32 Q114 45 145 62 Q129 76 151 80 Q129 92 145 98 Q114 115 126 128 Q108 131 108 148 Q92 138 80 152 Q68 138 52 148 Q52 131 34 128 Q46 115 15 98 Q31 92 9 80 Q31 76 15 62 Q46 45 34 32 Q52 29 52 12 Q68 22 80 8Z" fill="none" stroke="url(#g)" stroke-width="2.5"/>'
      || motif
      || '<g fill="'||c3||'"><circle cx="80" cy="8" r="2.5"/><circle cx="152" cy="80" r="2.5"/><circle cx="80" cy="152" r="2.5"/><circle cx="8" cy="80" r="2.5"/></g>'
      || '<g fill="none" stroke="'||c1||'" stroke-width="1.4" opacity=".9"><path d="M40 43 Q53 50 55 64 Q42 60 35 50Z M120 43 Q107 50 105 64 Q118 60 125 50Z M40 117 Q53 110 55 96 Q42 100 35 110Z M120 117 Q107 110 105 96 Q118 100 125 110Z"/></g></svg>';

    data_uri := 'data:image/svg+xml;base64,' || replace(encode(convert_to(svg,'UTF8'),'base64'), E'\n', '');
    frame_id := 'anime-frame-' || lpad(i::text,3,'0');

    update public.realm_cosmetics
       set image_url = data_uri,
           style_key = case when i % 5 = 0 then 'frame-anime-'||i else 'frame-art-'||i end,
           description = case when i % 5 = 0
             then 'Original anime-inspired frame with expressive ornaments, ribbons, petals and luminous details.'
             else 'Original illustrated fantasy, gothic, neon and elemental avatar frame with layered ornamental details.'
           end,
           active = true
     where id = frame_id;
  end loop;
end $$;
