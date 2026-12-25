-- Premium frame artwork refresh for anime-frame-003 through anime-frame-200.
-- Leaves Sakura Dragon and Crimson Requiem (001 and 002) untouched.
-- Does not change IDs, prices, ownership or equipped loadouts. Safe to rerun.

DO $$
DECLARE
  i integer;
  h integer;
  a text;
  b text;
  hi text;
  ornament text;
  artwork text;
  frame_key text;
BEGIN
  FOR i IN 3..200 LOOP
    h := (i * 37) % 360;
    a := format('hsl(%s,90%%,66%%)', h);
    b := format('hsl(%s,82%%,42%%)', (h + 42) % 360);
    hi := format('hsl(%s,95%%,88%%)', (h + 180) % 360);

    CASE (i % 8)
      WHEN 0 THEN ornament := '<g fill="none" stroke="'||a||'" stroke-width="2.4"><path d="M12 43 Q22 5 51 24 Q65 34 48 53 Q34 60 25 43 Q31 29 42 34"/><path d="M148 43 Q138 5 109 24 Q95 34 112 53 Q126 60 135 43 Q129 29 118 34"/><path d="M12 117 Q22 155 51 136 Q65 126 48 107 Q34 100 25 117 M148 117 Q138 155 109 136 Q95 126 112 107 Q126 100 135 117"/></g>';
      WHEN 1 THEN ornament := '<g fill="'||a||'" fill-opacity=".35" stroke="'||hi||'" stroke-width="1.5"><path d="M80 5 C63 24 65 37 80 46 C95 37 97 24 80 5Z"/><path d="M80 155 C63 136 65 123 80 114 C95 123 97 136 80 155Z"/><path d="M5 80 C24 63 37 65 46 80 C37 95 24 97 5 80Z"/><path d="M155 80 C136 63 123 65 114 80 C123 95 136 97 155 80Z"/></g>';
      WHEN 2 THEN ornament := '<g fill="none" stroke="'||a||'" stroke-width="2.5"><path d="M14 25 Q40 5 56 34 L43 55 Q25 51 14 25Z M146 25 Q120 5 104 34 L117 55 Q135 51 146 25Z M14 135 Q40 155 56 126 L43 105 Q25 109 14 135Z M146 135 Q120 155 104 126 L117 105 Q135 109 146 135Z"/></g>';
      WHEN 3 THEN ornament := '<path d="M80 5 L91 27 L116 14 L108 40 L145 52 L118 73 L149 80 L118 87 L145 108 L108 120 L116 146 L91 133 L80 155 L69 133 L44 146 L52 120 L15 108 L42 87 L11 80 L42 73 L15 52 L52 40 L44 14 L69 27Z" fill="none" stroke="'||a||'" stroke-width="2.6"/>';
      WHEN 4 THEN ornament := '<g fill="'||a||'" fill-opacity=".28" stroke="'||hi||'" stroke-width="1.8"><path d="M25 14 C4 13 9 43 40 54 Q59 40 47 24 Q37 14 25 14Z"/><path d="M135 14 C156 13 151 43 120 54 Q101 40 113 24 Q123 14 135 14Z"/><path d="M25 146 C4 147 9 117 40 106 Q59 120 47 136 Q37 146 25 146Z"/><path d="M135 146 C156 147 151 117 120 106 Q101 120 113 136 Q123 146 135 146Z"/></g>';
      WHEN 5 THEN ornament := '<g fill="none" stroke="'||a||'" stroke-width="2.2"><path d="M17 18 Q43 20 48 48 Q29 43 17 18Z M143 18 Q117 20 112 48 Q131 43 143 18Z M17 142 Q43 140 48 112 Q29 117 17 142Z M143 142 Q117 140 112 112 Q131 117 143 142Z"/><path d="M24 28 L45 47 M136 28 L115 47 M24 132 L45 113 M136 132 L115 113" stroke="'||hi||'"/></g>';
      WHEN 6 THEN ornament := '<g stroke="'||a||'" stroke-width="2" fill="'||b||'" fill-opacity=".45"><path d="M80 7 Q93 23 111 15 Q106 35 132 45 Q113 61 146 80 Q113 99 132 115 Q106 125 111 145 Q93 137 80 153 Q67 137 49 145 Q54 125 28 115 Q47 99 14 80 Q47 61 28 45 Q54 35 49 15 Q67 23 80 7Z"/></g>';
      ELSE ornament := '<g fill="none" stroke="'||a||'" stroke-width="2.5"><path d="M80 7 C62 25 51 20 39 34 Q55 38 59 55 Q70 48 80 38 Q90 48 101 55 Q105 38 121 34 C109 20 98 25 80 7Z"/><path d="M80 153 C62 135 51 140 39 126 Q55 122 59 105 Q70 112 80 122 Q90 112 101 105 Q105 122 121 126 C109 140 98 135 80 153Z"/></g>';
    END CASE;

    artwork := '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 160 160">'
      || '<defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'||hi||'"/><stop offset=".3" stop-color="'||a||'"/><stop offset=".7" stop-color="'||b||'"/><stop offset="1" stop-color="'||hi||'"/></linearGradient><filter id="f" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>'
      || '<circle cx="80" cy="80" r="73" fill="none" stroke="'||a||'" stroke-width="9" opacity=".22" filter="url(#f)"/>'
      || '<circle cx="80" cy="80" r="70" fill="none" stroke="url(#m)" stroke-width="6"/>'
      || '<circle cx="80" cy="80" r="65" fill="none" stroke="'||hi||'" stroke-width="1.4"/>'
      || '<circle cx="80" cy="80" r="61.5" fill="none" stroke="'||a||'" stroke-width="1.4" stroke-dasharray="2 3"/>'
      || '<g fill="none" stroke="url(#m)" stroke-width="2"><path d="M20 47 Q5 25 28 14 Q48 8 53 31 Q35 20 31 39 Q30 47 43 49 M140 47 Q155 25 132 14 Q112 8 107 31 Q125 20 129 39 Q130 47 117 49"/><path d="M20 113 Q5 135 28 146 Q48 152 53 129 Q35 140 31 121 Q30 113 43 111 M140 113 Q155 135 132 146 Q112 152 107 129 Q125 140 129 121 Q130 113 117 111"/></g>'
      || ornament
      || '<g stroke="'||hi||'" stroke-width="1.5" fill="'||a||'"><path d="M80 3 L87 10 L80 18 L73 10Z"/><path d="M157 80 L150 87 L142 80 L150 73Z"/><path d="M80 157 L73 150 L80 142 L87 150Z"/><path d="M3 80 L10 73 L18 80 L10 87Z"/></g>'
      || '<g fill="'||hi||'"><circle cx="26" cy="26" r="2"/><circle cx="134" cy="26" r="2"/><circle cx="26" cy="134" r="2"/><circle cx="134" cy="134" r="2"/></g>'
      || '</svg>';

    frame_key := 'anime-frame-' || lpad(i::text, 3, '0');

    UPDATE public.realm_cosmetics
       SET image_url = 'data:image/svg+xml;base64,' || replace(encode(convert_to(artwork, 'UTF8'), 'base64'), E'\n', ''),
           style_key = 'premium-art-' || lpad(i::text, 3, '0'),
           description = 'Premium fantasy avatar frame with polished metallic layers, engraved filigree, gemstone details and a distinct ornamental illustration.',
           active = true
     WHERE id = frame_key;
  END LOOP;
END $$;
