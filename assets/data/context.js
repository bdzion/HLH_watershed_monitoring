/* Healthy Lake Huron watershed monitoring - watershed, hydrological and management context.
   All rights reserved (see LICENSE).

   HAND-MAINTAINED. Unlike assets/data/site_data.js, this file is NOT written by the analysis
   package and is not overwritten when the analysis is rerun. It holds no results: only the
   watershed-science framing, the dual-register terminology, the policy context, the glossary
   additions and the reference list. Every number on the site still comes from site_data.js.

   Claim status is recorded on each statement so that readers can tell them apart:
     measured    - taken from these monitoring records (see site_data.js)
     established - supported by peer-reviewed literature, cited in `references` below
     inference   - the project team's reading of the evidence, not yet confirmed
     open        - a question still being settled with the conservation authorities
*/
window.HLH_CONTEXT = {
  version: '2026-11-30',

  /* ------------------------------------------------------------------ *
   * 1. Policy and management context
   * ------------------------------------------------------------------ */
  policy: {
    initiative: {
      name: 'Healthy Lake Huron: Clean Water, Clean Beaches',
      scope: "A partnership of federal and provincial ministries, local government, public health units, conservation authorities, First Nations and Métis communities, landowners and community groups, working on Lake Huron's southeast shore. It grew out of the Lake Huron Southeast Shores Initiative and has reported annually since 2008. Five priority watersheds were identified for concentrated work.",
      driver: 'The concern on this shoreline is nearshore water quality: nuisance algae, including Cladophora, and bacteria that close beaches. That is a different problem from the open-water, whole-lake phosphorus problem in Lake Erie, and it is driven by what arrives at the shore from nearby tributaries.',
      standing: 'The campaign is named in Annex 5 (Lakewide Management) of the Canada-Ontario Agreement on Great Lakes Water Quality and Ecosystem Health as one of the initiatives through which action for Lake Huron is taken.',
      status: 'established'
    },
    target_gap: {
      heading: 'There is no numeric phosphorus reduction target for these watersheds',
      body: 'Under the Canada-Ontario Agreement, numeric phosphorus load reduction targets have been established for Lake Erie. No equivalent numeric load target has been set for the Lake Huron southeast shore tributaries monitored here. In practice this means progress on these streams cannot be reported as a share of a reduction target, the way Lake Erie work can be. Until partners agree a target or a reference condition, the honest reporting unit is the direction and size of change against what the monitoring record can actually detect.',
      consequence: 'This is why the detectability work on the "Is it improving?" page matters so much here. Without a target, the only defensible yardstick is the smallest change the record could reveal.',
      status: 'established'
    },
    benchmarks: [
      {
        name: 'Provincial Water Quality Objective (PWQO), total phosphorus',
        value: '0.03 mg/L',
        issuer: 'Ontario Ministry of the Environment',
        note: 'An interim objective for rivers and streams, intended to protect against nuisance plant and algae growth. It is an objective rather than an enforceable limit, and it was not written to be applied to storm-event samples, which make up most of the samples here.',
        status: 'established'
      },
      {
        name: 'Canadian Water Quality Guideline, nitrate',
        value: '3 mg N/L',
        issuer: 'Canadian Council of Ministers of the Environment (CCME)',
        note: 'A long-term guideline for the protection of aquatic life. It addresses direct toxicity to stream life, not algae growth in the lake.',
        status: 'established'
      }
    ],
    reporting: {
      heading: 'What a reporting framework for these watersheds needs',
      items: [
        'A reference condition or an agreed reduction target, so that change has a yardstick.',
        'The contributing area for every gauge, so that export can be expressed per hectare and watersheds of different size can be ranked for investment.',
        'The smallest detectable change reported alongside every trend, so that "no change found" is never read as "no change happened".',
        'Separate reporting of the dissolved and particulate fractions of phosphorus, because the practices in the ground act on the particulate fraction.',
        'A dated inventory of practices, by location and treated area, so that effort on the land can be matched to signal in the stream.'
      ],
      status: 'inference'
    }
  },

  /* ------------------------------------------------------------------ *
   * 2. Audience routes
   * ------------------------------------------------------------------ */
  audiences: [
    {
      id: 'policy',
      label: 'I set policy or fund the work',
      lead: 'Start with what can be concluded, what cannot yet be concluded, and what the monitoring is worth.',
      steps: [
        ['index.html#short', 'Five findings', 'The short version, with the mechanism behind each one.'],
        ['change.html', 'Is it improving?', 'Why no improvement is visible yet, and why that is not evidence of failure.'],
        ['pathways.html#levers', 'Practices and pathways', 'Which practices can and cannot act on what these streams are carrying.'],
        ['next.html#indicators', 'Indicators', 'What to ask for in future reporting.'],
        ['data.html#flags', 'Open questions', 'Three issues that must be settled before the numbers harden.']
      ]
    },
    {
      id: 'practice',
      label: 'I work in a watershed',
      lead: 'Start with how these streams behave, where the load comes from, and what the records can support.',
      steps: [
        ['compare.html#signatures', 'Watershed signatures', 'How the five streams differ hydrologically, side by side.'],
        ['pathways.html', 'How water and nutrients move', 'Surface runoff, tile drainage and the channel, season by season.'],
        ['compare.html#within', 'Where it comes from', 'Tile outlets, field edges and berm ponds against the creek.'],
        ['watersheds.html', 'One watershed at a time', 'Full profile, including what each record can and cannot support.'],
        ['change.html#detect', 'What monitoring can detect', 'How large a change has to be before your record can show it.']
      ]
    }
  ],

  /* ------------------------------------------------------------------ *
   * 3. Hydrological signature metrics
   *    `key` indexes into watershed.stats in site_data.js, except `area`.
   * ------------------------------------------------------------------ */
  signatures: [
    {
      key: 'area', label: 'Drainage area to the gauge', term: 'Contributing (drainage) area',
      unit: 'km²', dp: 1, good: null,
      what: 'The land whose water passes the gauge.',
      why: 'Everything expressed per unit area depends on it. Where it is unmapped, export per hectare cannot be calculated and the watershed cannot be ranked against the others for investment.'
    },
    {
      key: 'flashiness', label: 'Flashiness', term: 'Flashiness index',
      unit: 'R-B index', dp: 2, good: 'low',
      what: 'How much flow swings from one day to the next, relative to total flow. Calculated as the Richards-Baker flashiness index.',
      why: 'A flashy stream delivers its load in short bursts. Flashiness sets the sampling design: the flashier the stream, the more completely a monthly bottle misses the load.',
      ref: 'baker2004'
    },
    {
      key: 'slow_index', label: 'Slow-flow share', term: 'Slow-flow index (baseflow index)',
      unit: 'fraction', dp: 2, good: null,
      what: 'The share of flow arriving between storms rather than during them.',
      why: 'In tile-drained land this includes tile flow, so it is not a measure of groundwater alone. Read with flashiness, it says how quickly the catchment routes water; it cannot by itself separate the surface pathway from the tile pathway.'
    },
    {
      key: 'time_to_peak', label: 'Time to peak', term: 'Time to peak',
      unit: 'h', dp: 0, good: null,
      what: 'Typical hours from the middle of the rainfall to the peak of the storm hydrograph.',
      why: 'The warning time available, and the window in which a storm sampler has to be triggered and running.'
    },
    {
      key: 'half_time', label: 'Recession half-time', term: 'Recession half-time',
      unit: 'h', dp: 1, good: null,
      what: 'Hours for flow to fall to half the peak after a storm.',
      why: 'How long the stream holds elevated flow, and so how long the load keeps moving after the rain stops.'
    },
    {
      key: 'after24', label: 'Flow left after 24 h', term: 'Peak-centred hydrograph',
      unit: '% of peak', dp: 0, good: null,
      what: 'Flow one day after the storm peak, as a percentage of the peak.',
      why: 'The single plainest measure of whether a storm passes in hours or in days.'
    },
    {
      key: 'storms_per_year', label: 'Storms a year', term: 'Hydrograph',
      unit: 'events/y', dp: 0, good: null,
      what: 'Number of separately identifiable storm events a year in the flow record.',
      why: 'Sets how many events a storm-sampling programme has to cover to represent the year.'
    },
    {
      key: 'nov_apr', label: 'Water leaving Nov-Apr', term: 'Non-growing season',
      unit: '%', dp: 0, good: null,
      what: 'Share of the annual water volume leaving between November and April.',
      why: 'Export is concentrated in the non-growing season, when crops take up little water, evaporation is low and soils are wet or frozen. Practices and sampling that only operate in the growing season address the smaller half of the year.'
    },
    {
      key: 'runoff_share', label: 'Runoff ratio', term: 'Runoff ratio',
      unit: '%', dp: 0, good: null,
      what: 'Stream flow as a share of rainfall over the year.',
      why: 'A water-balance sanity check. In this region it should sit well under half; a value near or above one means the flow record, the rainfall record or the area is wrong.'
    },
    {
      key: 'tp_top10', label: 'Phosphorus in the wettest 10% of the time', term: 'Load',
      unit: '%', dp: 0, good: null,
      what: 'Share of the total phosphorus load carried while flow is in its highest tenth.',
      why: 'The event-dominance signal. It is the reason grab samples on calendar visits under-estimate the load, and the reason storm sampling is not a refinement but a requirement.'
    },
    {
      key: 'dissolved_share', label: 'Dissolved share of phosphorus', term: 'Dissolved reactive phosphorus',
      unit: '%', dp: 0, good: 'low',
      what: 'Share of the total phosphorus that is dissolved rather than attached to particles.',
      why: 'The most management-relevant number on this page. Settling acts on the particulate fraction and does not remove the dissolved fraction from the water that passes through, though reducing runoff volume reduces the amount of it carried. It is the fraction algae can use immediately, and how much the practices here achieve on it has not been measured.'
    }
  ],

  /* ------------------------------------------------------------------ *
   * 4. Transport pathways
   * ------------------------------------------------------------------ */
  pathways: [
    {
      id: 'surface',
      name: 'Surface runoff',
      term: 'Saturation-excess and infiltration-excess overland flow', glossary_key: 'Saturation-excess runoff',
      when: 'During rain on wet, frozen or crusted ground, and during snowmelt. Concentrated in the non-growing season.',
      carries: 'Soil particles and the phosphorus attached to them; some dissolved phosphorus washed from surface soil and crop residue.',
      evidence: 'In Gully Creek, water ponded behind berms — which is surface runoff caught before it reaches the channel — carried 1.68 times the creek\'s phosphorus concentration and only 0.20 times its nitrate. That contrast is the signature of a surface pathway.',
      evidence_status: 'measured',
      intercepted_by: 'Berms (water and sediment control basins), grassed waterways, buffer strips, residue and tillage management, cover crops.'
    },
    {
      id: 'tile',
      name: 'Tile drainage',
      term: 'Subsurface drainage, including preferential and macropore flow', glossary_key: 'Macropore and preferential flow',
      when: 'Whenever the soil is wet enough to drain, mainly from autumn to spring. Tiles can respond within hours of rain, so tile flow is not slow flow.',
      carries: 'Nitrate, which moves freely with water; dissolved phosphorus; and, through cracks and macropores, some particulate phosphorus.',
      evidence: 'In Gully Creek, the tile-drain outlet carried 0.98 times the creek\'s nitrate but only 0.32 times its sediment — water as rich in nitrate as the creek and far clearer. Phosphorus losses through tile drainage are no longer treated as negligible in the literature.',
      evidence_status: 'measured and established',
      evidence_ref: 'king2015',
      intercepted_by: 'Controlled drainage, blind inlets, phosphorus-sorbing structures, nutrient rate and timing, and anything that reduces the soil phosphorus pool. Not berms or waterways, which sit on the surface pathway.'
    },
    {
      id: 'channel',
      name: 'The channel and its banks',
      term: 'In-channel storage, bank erosion and remobilization', glossary_key: 'Bank erosion and remobilization',
      when: 'During high flows, and continuously in reaches with unstable banks.',
      carries: 'Sediment and particulate phosphorus entrained from banks and bed, and material deposited in earlier events and picked up again.',
      evidence: 'This project has not separated channel sources from field sources. The within-watershed stations measure concentration, not flow, so they cannot be converted into contributions.',
      evidence_status: 'open',
      intercepted_by: 'Bank stabilization, channel and floodplain restoration, livestock exclusion.'
    }
  ],

  pathway_notes: [
    {
      heading: 'Why nitrate behaves differently from phosphorus',
      body: 'Nitrate is soluble and does not attach to soil, so it travels the subsurface pathway and arrives largely through tiles and shallow groundwater. Phosphorus attached to particles travels the surface pathway. This is why, in these records, storm size explains much of the variation in phosphorus between storms while the watershed itself explains far more of the variation in nitrate than storm size does: phosphorus is mobilized by the event, nitrate is supplied by the landscape. It also explains why practices built to settle soil cannot be expected to lower nitrate.',
      status: 'measured and established'
    },
    {
      heading: 'Cold-season export is the main event',
      body: 'Between 63% and 81% of the water leaves these watersheds from November to April, and at South Pine River 92% of the phosphorus does. At Garvey Glenn about 72% of storm rainfall runs off quickly in the cold season against 27% in the warm season — the same rain, more than twice the runoff — because crops are not transpiring, evaporation is low and soils are wet, frozen or snow-covered. Warming winters are expected to shift flow further toward the subsurface pathway and to change dissolved nutrient export in cold agricultural catchments.',
      status: 'measured and established',
      ref: 'hanke2024'
    },
    {
      heading: 'Effects do not add up from field to outlet',
      body: 'A concentration measured at a field edge is not a load, and a load reduction at a field edge is not a load reduction at the stream mouth. Between the two lie the fraction of the watershed treated, the delivery of material along the pathway, and storage in ditches and the channel that releases later. The within-watershed figures on this site are concentration ratios on matched days; converting them into contributions requires flow measurement at those stations, which does not yet exist. Combining practices also does not add: an upland practice changes the water and load arriving at a downslope practice, so the pair delivers less than the sum of the two alone.',
      status: 'established'
    },
    {
      heading: 'Legacy stores delay the response',
      body: 'Phosphorus and nitrogen accumulated in soils, ditch sediments and shallow groundwater continue to supply the stream after management on the land improves. Time lags between a change in inputs and a change in stream concentration can run to decades, and they are longer where the subsurface store is larger. Expectations for these watersheds should be set accordingly: the practices in the ground are being asked to show themselves against both weather noise and a draining legacy store.',
      status: 'established',
      ref: 'vanmeter2017'
    },
    {
      heading: 'The same practice can be a sink or a source',
      body: 'Retention is conditional, not guaranteed. Wetlands and ponds can release phosphorus rather than retain it depending on hydraulic loading, incoming concentration, legacy phosphorus in their sediments and their design — a meta-analysis of restored and constructed wetlands found both behaviours, with diverging controls. Cover crops are a second example: frost-intolerant species can release dissolved phosphorus after freeze-thaw cycles, although in an Ontario field study the phosphorus released from the vegetation was not reflected in surface runoff or tile concentrations, and frost-tolerant species showed no increase. Practice choice in cold regions therefore has to be specific, and the local answer is worth measuring.',
      status: 'established',
      ref: 'ury2023'
    }
  ],

  /* ------------------------------------------------------------------ *
   * 5. Practices against pathways
   * ------------------------------------------------------------------ */
  practices: [
    {
      name: 'Berm / water and sediment control basin',
      pathway: 'surface',
      acts_on: ['Sediment', 'Particulate phosphorus'],
      passes: ['Dissolved phosphorus', 'Nitrate'],
      how: 'Ponds storm runoff in a field draw for a day or so and releases it slowly through a pipe, so particles settle.',
      local: '31 berms are on record in Garvey Glenn. Those with a recorded size treat about 18% of the land above the gauge, perhaps 38% counting the rest.',
      local_status: 'measured'
    },
    {
      name: 'Grassed waterway',
      pathway: 'surface',
      acts_on: ['Sediment', 'Particulate phosphorus'],
      passes: ['Dissolved phosphorus', 'Nitrate'],
      how: 'Lines the path of concentrated surface flow with sod so the channel does not erode.',
      local: '15 grassed waterways are on record in Garvey Glenn.',
      local_status: 'measured'
    },
    {
      name: 'Buffer strip',
      pathway: 'surface',
      acts_on: ['Sediment', 'Particulate phosphorus'],
      passes: ['Dissolved phosphorus', 'Nitrate', 'Anything arriving by tile'],
      how: 'Slows and filters sheet flow at the field margin.',
      local: 'Where a tile outlet discharges past the buffer into the channel, the buffer does not treat that water.',
      local_status: 'established'
    },
    {
      name: 'Cover crop',
      pathway: 'surface',
      acts_on: ['Sediment', 'Particulate phosphorus'],
      passes: ['Nitrate (partly taken up)', 'Dissolved phosphorus (variable)'],
      how: 'Holds soil over the non-growing season and takes up residual nitrogen.',
      local: 'Species choice matters in cold regions: frost-intolerant species can release dissolved phosphorus after freeze-thaw. Not yet tested in these watersheds.',
      local_status: 'established'
    },
    {
      name: 'Controlled drainage',
      pathway: 'tile',
      acts_on: ['Nitrate', 'Tile water volume'],
      passes: ['Surface runoff, which may increase'],
      how: 'Raises the tile outlet in the non-growing season so less water, and less nitrate, leaves by the drain.',
      local: 'Reaches the pathway that the berms and waterways cannot. Trade-offs with surface runoff and dissolved phosphorus need local testing before wide promotion.',
      local_status: 'inference'
    },
    {
      name: 'Nutrient rate, timing, placement',
      pathway: 'both',
      acts_on: ['Dissolved phosphorus', 'Nitrate', 'Particulate phosphorus'],
      passes: ['Legacy phosphorus already in the soil'],
      how: 'Reduces the amount of readily mobilized nutrient present when runoff happens; subsurface placement keeps it out of the thin surface layer that runoff strips.',
      local: 'The only lever on this list that acts on both pathways and on the dissolved fraction. No dated application records are held for these watersheds.',
      local_status: 'open'
    },
    {
      name: 'Wetland or pond',
      pathway: 'both',
      acts_on: ['Sediment', 'Particulate phosphorus', 'Nitrate (by denitrification)'],
      passes: ['Dissolved phosphorus, which may also be released'],
      how: 'Holds water long enough for particles to settle and for nitrate to be processed.',
      local: 'Behaviour is conditional: retention or release depends on loading, incoming concentration, legacy sediment phosphorus and design.',
      local_status: 'established'
    }
  ],

  /* ------------------------------------------------------------------ *
   * 6. Glossary additions (merged with the generated glossary)
   * ------------------------------------------------------------------ */
  glossary_extra: [
    { term: 'Contributing area (unmapped)', meaning: 'Three of the six gauges here have no mapped drainage area. Without it, concentration and load can be reported but export per hectare cannot, so those watersheds cannot be ranked against the others for where to invest.' },
    { term: 'Critical source area', meaning: 'The part of a watershed that supplies a disproportionate share of the load, because a source of nutrients coincides with a pathway that delivers it. Targeting these areas is more effective per dollar than treating land evenly.' },
    { term: 'Delivery ratio', meaning: 'The share of material leaving a field that actually reaches the watershed outlet. It is why a reduction measured at a field edge is larger than the reduction seen at the stream mouth.' },
    { term: 'Dual register', meaning: 'This site gives the everyday phrase first and the technical term beside it, so that readers can move between this site, the technical report and the wider literature without having to translate.' },
    { term: 'Bank erosion and remobilization', meaning: 'Soil and attached phosphorus picked up from the stream’s own banks and bed, including material that was deposited in an earlier storm and is carried again by the next one. It arrives at the gauge looking like a field source, and separating the two needs work this project has not yet done.' },
    { term: 'Flashiness index', meaning: 'The Richards-Baker flashiness index: day-to-day change in flow divided by total flow. Higher means flashier. It varies little from year to year, which makes it useful for detecting change in flow behaviour.' },
    { term: 'Macropore and preferential flow', meaning: 'Water moving quickly down cracks, root channels and worm burrows instead of soaking evenly through the soil. It is how particles and phosphorus can reach a tile drain within hours, which simple soil-filtering assumptions would not predict.' },
    { term: 'Recession half-time', meaning: 'The number of hours it takes flow to fall to half its peak after a storm. A short half-time means the storm, and the material it carries, has passed within hours.' },
    { term: 'Time to peak', meaning: 'The hours between the middle of the rainfall and the peak of the storm hydrograph. It is the warning time available, and the window in which an automatic sampler has to be triggered and running.' },
    { term: 'Non-growing season', meaning: 'Roughly November to April here: the months when crops take up little water, evaporation is low and soils are wet, frozen or snow-covered. Most of the water and most of the phosphorus leave in this period.' },
    { term: 'Non-additivity', meaning: 'Two practices together deliver less than the sum of each alone, because the upslope practice changes the water and load arriving at the downslope one. Adding up individual practice efficiencies overstates what a combination achieves.' },
    { term: 'Particulate phosphorus', meaning: 'Phosphorus attached to soil particles. It is the fraction that settles out, and so the fraction that berms, waterways and buffers can act on. Total phosphorus minus dissolved phosphorus.' },
    { term: 'Pathway', meaning: 'The route water and the material it carries take from the land to the stream: over the surface, through tile drains, through shallow groundwater, or from the channel itself. Which pathway dominates decides which practices can work.' },
    { term: 'Provincial Water Quality Objective (PWQO)', meaning: 'An Ontario objective for water quality. The interim objective used here is 0.03 mg/L of total phosphorus for rivers and streams, intended to protect against nuisance plant and algae growth. It is an objective, not an enforceable limit, and it was not written for storm-event samples.' },
    { term: 'Saturation-excess runoff', meaning: 'Runoff that happens because the soil is already full of water, rather than because rain is falling faster than it can soak in. It is the usual way runoff is generated on this landscape, and it means runoff depends on how wet the ground already was.' },
    { term: 'Storm-event dominance', meaning: 'When most of the yearly load leaves in a small fraction of the time. Here the wettest tenth of the time carries 64% to 89% of the phosphorus, so a sampling programme that misses storms misses the load.' }
  ],

  /* ------------------------------------------------------------------ *
   * 7. References. DOIs are given where they have been confirmed.
   * ------------------------------------------------------------------ */
  references: [
    {
      id: 'baker2004', topic: 'Flashiness',
      text: 'Baker, D.B., Richards, R.P., Loftus, T.T., Kramer, J.W. (2004). A new flashiness index: characteristics and applications to Midwestern rivers and streams. Journal of the American Water Resources Association 40(2): 503-522.',
      doi: '10.1111/j.1752-1688.2004.tb01046.x',
      used_for: 'The flashiness index reported for each stream.'
    },
    {
      id: 'king2015', topic: 'Tile drainage and phosphorus',
      text: 'King, K.W., Williams, M.R., Macrae, M.L., Fausey, N.R., Frankenberger, J., Smith, D.R., Kleinman, P.J.A., Brown, L.C. (2015). Phosphorus transport in agricultural subsurface drainage: a review. Journal of Environmental Quality 44(2): 467-485.',
      doi: '10.2134/jeq2014.04.0163',
      used_for: 'That phosphorus, including the dissolved fraction, moves through tile drainage and is not negligible.'
    },
    {
      id: 'hanke2024', topic: 'Climate, seasonality and the subsurface pathway',
      text: 'Hanke, K., Singh, N.K., Basu, N.B., Michaud, A., Yang, W., Macrae, M.L. (2024). Going underground: changing climate and flow seasonality may increase subsurface flow contribution and modify dissolved nutrient export from agricultural catchments. Journal of Great Lakes Research 50: 102452.',
      doi: '10.1016/j.jglr.2024.102452',
      used_for: 'That warming winters are expected to shift flow toward the subsurface pathway and change dissolved nutrient export.'
    },
    {
      id: 'vanmeter2017', topic: 'Time lags and legacy nutrients',
      text: 'Van Meter, K.J., Basu, N.B. (2017). Time lags in watershed-scale nutrient transport: an exploration of dominant controls. Environmental Research Letters 12: 084017.',
      doi: '10.1088/1748-9326/aa7bf4',
      used_for: 'That the stream response to a change in management can lag by years to decades.'
    },
    {
      id: 'ury2023', topic: 'Wetlands as sink or source',
      text: 'Ury, E.A., Arrumugam, P., Herbert, E.R., Badiou, P., Page, B., Basu, N.B. (2023). Source or sink? Meta-analysis reveals diverging controls of phosphorus retention and release in restored and constructed wetlands. Environmental Research Letters 18: 083002.',
      doi: '10.1088/1748-9326/ace6bf',
      used_for: 'That constructed and restored wetlands can release phosphorus as well as retain it, under identifiable controls.'
    },
    {
      id: 'yang2016', topic: 'Non-linear response to wetland change',
      text: 'Yang, W., Liu, Y., Ou, C., Gabor, S. (2016). Examining water quality effects of riparian wetland loss and restoration scenarios in a southern Ontario watershed. Journal of Environmental Management 174: 26-34.',
      doi: '10.1016/j.jenvman.2016.03.001',
      used_for: 'That the water-quality response to landscape change is non-linear, so the shape of a response matters as much as its size.'
    },
    {
      id: 'liu2016', topic: 'BMP scenarios in a southern Ontario watershed',
      text: 'Liu, Y., Yang, W., Leon, L., Wong, I., McCrimmon, C., Dove, A., Fong, P. (2016). Hydrologic modeling and evaluation of Best Management Practice scenarios for the Grand River watershed in Southern Ontario. Journal of Great Lakes Research 42: 1289-1301.',
      doi: '10.1016/j.jglr.2016.02.008',
      used_for: 'A comparable approach to testing practice scenarios with a watershed model in this region.'
    },
    {
      id: 'moriasi2015', topic: 'Model performance criteria',
      text: 'Moriasi, D.N., Gitau, M.W., Pai, N., Daggupati, P. (2015). Hydrologic and water quality models: performance measures and evaluation criteria. Transactions of the ASABE 58(6): 1763-1785.',
      doi: '10.13031/trans.58.10715',
      used_for: 'The standard against which the planned watershed model will be judged, so that the test is set before the model is built.'
    },
    {
      id: 'yang2025', topic: 'Decision-support tools with stakeholders',
      text: 'Yang, W., Liu, Y., Shao, H., Iravani, M., Yu, Z., Weber, M. (2025). Developing a cloud-based WebGIS tool for communicating integrated ecosystem services assessment modeling to conservation stakeholders. Journal of Environmental Management 375: 124372.',
      doi: '10.1016/j.jenvman.2025.124372',
      used_for: 'That a decision-support tool has to be judged on whether partners can use it, not only on whether it runs.'
    },
    {
      id: 'cober2019', topic: 'Cover crops and winter phosphorus release',
      text: 'Cober, J.R., Macrae, M.L., Van Eerd, L.L. (2019). Winter phosphorus release from cover crops and linkages with runoff chemistry. Journal of Environmental Quality.',
      doi: null,
      doi_note: 'DOI not confirmed in this build; verify before citing in print.',
      used_for: 'That freeze-thaw release of dissolved phosphorus from cover crops depends on species and frost exposure, and that in an Ontario field setting the released phosphorus was not reflected in runoff concentrations.'
    }
  ]
};
