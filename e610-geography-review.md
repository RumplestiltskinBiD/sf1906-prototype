# E6.10 — full map review against V8

Experimental geometry only, based on E6.9.2. The original sourceReference is the unchanged V8 reference from main:physical-map-lab.html. All comparisons use the same physical coordinate space (900 × 600 mm).

| Layout | Silhouette IoU | ID-weighted district IoU | Park area (mm²) |
| --- | ---: | ---: | ---: |
| E6.9.2 | 66.91% | 14.89% | 10,769 |
| A | 73.34% | 25.97% | 18,003 |
| B | 73.28% | 24.84% | 19,000 |
| B, reviewed and polished (E6.10) | 73.85% | 26.04% | 19,000 |

IoU is area intersection divided by union, not an aesthetic score. District metric sums intersections and unions per matching ID. A jointly shifts components and boundaries without rotation. B changes the packing: North Beach 2+1, the Inner Richmond counters return to a horizontal block, freeing the Western Addition boundary. B is visually preferable in these regions and restores the park more closely. Further review of B eliminated the eastern SoMa step by moving Financial District and Civic Center counter blocks, and brought up SoMa, Mission Bay and two Potrero sites to improve southern shape. Presidio and Twin Peaks contours were reshaped. This final candidate improves both overlap measures.

No district IDs or component ownership, count, physical dimensions, tile diameter, track or gameplay adjacency changed. Four counters rotate by 90 degrees; all 96 component positions change. Existing geometry validation is retained: 70 hex sites, eight logistics components, 18 counters; 47 links with no added edges; 6 mm gap, 3 mm district clearance; all components clear the 12 mm fold bands; four ports 3 mm from open water; one continuous coast, no holes. Numeric floating-point tolerance 1e-6 mm.

Two tested but rejected cuts are included in the interactive viewer: Potrero -8 mm intersects potrero-2 and potrero-5 and leaves Union Iron 2.31 mm from shore; Mission/Noe Valley -5 mm intersects mission-1, mission-2 and leaves mission-3 with 0.56 mm clearance. These are not applied. The remaining dense south cannot simply be trimmed without violating current physical layout. Candidate is not an exact facsimile of V8 or a final print design.

Files: e610-draft-a.json, e610-draft-b.json, e610-global-geography.json, SF1906_E6_10_global_geography.html (one standalone viewer), e610-geography-qa.mjs, e610-viewer-qa.mjs. Geometry QA independently checks all three and reproduces rejected cuts. Viewer QA checks desktop, phone portrait, phone landscape, comparison scale, component counts, zoom, overlay and download.
