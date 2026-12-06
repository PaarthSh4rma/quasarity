# Rarity evaluation — IGNITION

Decision: retain editorial-1 numerical scoring. No player response data or context-calibrated popularity model demonstrates a better replacement. New priors remain explicitly estimated editorial anchors; missing and tied priors use neutral 60 and are displayed as Unranked.

The model preserves 20–100 min/max rank normalization among distinct known ranks, identical alias scores, deterministic ties and a 700-point expedition cap. Small sets force extreme endpoints; missing=60 can exceed a known common answer but never gets automatic 100. Global salience anchors are not question-specific response probabilities. Numeric reasoning questions currently have no defensible rarity model and remain neutral.

## Name a terrestrial planet in our Solar System.

| Answer | Estimated score | Prior |
| --- | ---: | --- |
| Mercury | 100 | 4 |
| Venus | 73 | 3 |
| Mars | 47 | 2 |
| Earth | 20 | 1 |

## Name a founding country of the European Economic Community in 1957.

| Answer | Estimated score | Prior |
| --- | ---: | --- |
| Luxembourg | 100 | 6 |
| Netherlands | 84 | 5 |
| Belgium | 68 | 4 |
| Italy | 52 | 3 |
| Germany | 36 | 2 |
| France | 20 | 1 |

## Name a chemical element in IUPAC group 11, excluding the lanthanoid and actinoid rows.

| Answer | Estimated score | Prior |
| --- | ---: | --- |
| Copper | 100 | 2 |
| Roentgenium | 60 | neutral; missing |
| Silver | 20 | 1 |
| Gold | 20 | 1 |

## Name a UN member country listed in Africa.

| Answer | Estimated score | Prior |
| --- | ---: | --- |
| Lesotho | 100 | 3 |
| Eswatini | 100 | 3 |
| Angola | 60 | neutral; missing |
| Burundi | 60 | neutral; missing |
| Benin | 60 | neutral; missing |
| Burkina Faso | 60 | neutral; missing |
| Botswana | 60 | neutral; missing |
| Central African Republic | 60 | neutral; missing |
| Ivory Coast | 60 | neutral; missing |
| Cameroon | 60 | neutral; missing |
| Democratic Republic of the Congo | 60 | neutral; missing |
| Republic of the Congo | 60 | neutral; missing |
| Comoros | 60 | neutral; missing |
| Cape Verde | 60 | neutral; missing |
| Djibouti | 60 | neutral; missing |
| Algeria | 60 | neutral; missing |
| Eritrea | 60 | neutral; missing |
| Ethiopia | 60 | neutral; missing |
| Gabon | 60 | neutral; missing |
| Ghana | 60 | neutral; missing |
| Guinea | 60 | neutral; missing |
| Gambia | 60 | neutral; missing |
| Guinea-Bissau | 60 | neutral; missing |
| Equatorial Guinea | 60 | neutral; missing |
| Kenya | 60 | neutral; missing |
| Liberia | 60 | neutral; missing |
| Libya | 60 | neutral; missing |
| Morocco | 60 | neutral; missing |
| Madagascar | 60 | neutral; missing |
| Mali | 60 | neutral; missing |
| Mozambique | 60 | neutral; missing |
| Mauritania | 60 | neutral; missing |
| Mauritius | 60 | neutral; missing |
| Malawi | 60 | neutral; missing |
| Namibia | 60 | neutral; missing |
| Niger | 60 | neutral; missing |
| Nigeria | 60 | neutral; missing |
| Rwanda | 60 | neutral; missing |
| Sudan | 60 | neutral; missing |
| Senegal | 60 | neutral; missing |
| Sierra Leone | 60 | neutral; missing |
| Somalia | 60 | neutral; missing |
| South Sudan | 60 | neutral; missing |
| São Tomé and Príncipe | 60 | neutral; missing |
| Seychelles | 60 | neutral; missing |
| Chad | 60 | neutral; missing |
| Togo | 60 | neutral; missing |
| Tunisia | 60 | neutral; missing |
| Tanzania | 60 | neutral; missing |
| Uganda | 60 | neutral; missing |
| Zambia | 60 | neutral; missing |
| Zimbabwe | 60 | neutral; missing |
| Egypt | 20 | 2 |
| South Africa | 20 | 2 |

## Name a positive divisor of 100 other than 1 or 100.

| Answer | Estimated score | Prior |
| --- | ---: | --- |
| 10 | 60 | neutral; missing |
| 2 | 60 | neutral; missing |
| 20 | 60 | neutral; missing |
| 25 | 60 | neutral; missing |
| 4 | 60 | neutral; missing |
| 5 | 60 | neutral; missing |
| 50 | 60 | neutral; missing |

## Evaluation limits

No empirical calibration or player-percentage claim. The expanded anchor coverage is sparse; many questions are entirely neutral. Rarity strategy is weaker on numeric questions. Introducing surprisal without observed counts would merely re-express subjective assumptions, so no scoring-v2 formula is shipped. Existing content-1 question rankings and scores remain unchanged; historical alias validation is retained.

Validation: 500 arbitrary prior-set invariant trials cover monotonic known ranks, bounds, missing priors, ties and alias equivalence. Representative data above is generated from the actual compiled bundle. Independent human salience acceptance remains pending.
