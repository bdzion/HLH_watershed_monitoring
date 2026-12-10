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
      driver: 'The concern on this shoreline is nearshore water quality: nuisance algae, including Cladophora, and bacteria that close beaches. That is a different problem from the open-water, whole-lake phosphorus problem in Lake Erie, and it is driven by what arrives at the shore from nearby tributaries. The streams themselves are also habitat: Gully Creek supports one of the few Canadian populations of redside dace, an endangered species, in an area unaffected by the urbanization that caused losses elsewhere in its range.',
      standing: 'The campaign is named in Annex 5 (Lakewide Management) of the Canada-Ontario Agreement on Great Lakes Water Quality and Ecosystem Health as one of the initiatives through which action for Lake Huron is taken.',
      status: 'established'
    },
    target_gap: {
      heading: 'There is no numeric phosphorus reduction target for these watersheds',
      body: 'Under the Canada-Ontario Agreement, numeric phosphorus load reduction targets have been established for Lake Erie. No equivalent numeric load target has been set for the Lake Huron southeast shore tributaries monitored here. In practice this means progress on these streams cannot be reported as a share of a reduction target, the way Lake Erie work can be. Until partners agree a target or a reference condition, the honest reporting unit is the direction and size of change against what the monitoring record can actually detect.',
      consequence: 'This is why the detectability analysis on the Trends and patterns page carries particular weight here. In the absence of a target, the only defensible reference is the minimum change the record could have resolved.',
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
        'A reference condition or an agreed reduction target, against which observed change can be assessed.',
        'The contributing area for every gauge, so that export can be expressed per hectare and watersheds of different size can be ranked for investment.',
        'The minimum detectable change reported alongside every trend, so that a non-significant result is not read as evidence that no change has occurred.',
        'Separate reporting of the dissolved and particulate fractions of phosphorus, because the practices installed to date act principally on the particulate fraction.',
        'A dated inventory of practices, by location and treated area, so that implementation on the land can be aligned with the stream record.'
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
      lead: 'Begin with what the records support, what they do not yet support, and what the monitoring has made possible.',
      steps: [
        ['index.html#findings', 'The four findings', 'What the records support, with the mechanism behind each one.'],
        ['change.html', 'Trends and patterns', 'What the records show, and why a modest improvement would not yet be visible.'],
        ['pathways.html#levers', 'Practices and pathways', 'Which practices can and cannot act on what these streams are carrying.'],
        ['knowledge.html', 'Generating knowledge', 'The work built on this record, and what it settled.'],
        ['next.html#indicators', 'Indicators', 'What to ask for in future reporting.'],
        ['data.html#flags', 'Quality control', 'The three checks open with partners, and what answering each would unlock.']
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
        ['change.html#detect', 'What monitoring can detect', 'The magnitude a change must reach before a record of this length and variability can resolve it.']
      ]
    }
  ],

  /* ------------------------------------------------------------------ *
   * 3. Hydrological signature metrics
   *    `key` indexes into watershed.stats in site_data.js, except `area`.
   * ------------------------------------------------------------------ */
  signatures: [
    {
      key: 'area', label: 'Contributing drainage area', term: 'Contributing (drainage) area',
      unit: 'km²', dp: 1, good: null,
      what: 'The land whose water passes the gauge.',
      why: 'Everything expressed per unit area depends on it. Where it is unmapped, export per hectare cannot be calculated and the watershed cannot be ranked against the others for investment.'
    },
    {
      key: 'flashiness', label: 'Richards–Baker flashiness index', term: 'Flashiness index',
      unit: 'dimensionless', dp: 2, good: 'low',
      what: 'The sum of day-to-day changes in flow divided by total flow: how much the stream swings from one day to the next. Higher means flashier.',
      why: 'A flashy stream delivers its load in short bursts. Flashiness sets the sampling design: the flashier the stream, the more completely a monthly bottle misses the load.',
      ref: 'baker2004'
    },
    {
      key: 'slow_index', label: 'Baseflow index', term: 'Slow-flow index (baseflow index)',
      unit: 'fraction', dp: 2, good: null,
      what: 'The fraction of total flow that arrives between storms rather than during them, separated from the hydrograph.',
      why: 'In tile-drained land this includes tile flow, so it is not a measure of groundwater alone. Read with flashiness, it says how quickly the catchment routes water; it cannot by itself separate the surface pathway from the tile pathway.'
    },
    {
      key: 'time_to_peak', label: 'Time to peak', term: 'Time to peak',
      unit: 'h', dp: 0, good: null,
      what: 'Hours from the centroid of rainfall to the peak of the storm hydrograph.',
      why: 'The warning time available, and the window in which a storm sampler has to be triggered and running.'
    },
    {
      key: 'half_time', label: 'Recession half-time', term: 'Recession half-time',
      unit: 'h', dp: 1, good: null,
      what: 'Hours for discharge to fall to half the peak on the falling limb of the hydrograph.',
      why: 'How long the stream holds elevated flow, and so how long the load keeps moving after the rain stops.'
    },
    {
      key: 'after24', label: 'Discharge 24 h after peak', term: 'Peak-centred hydrograph',
      unit: '% of peak', dp: 0, good: null,
      what: 'Discharge one day after the storm peak, as a percentage of the peak discharge.',
      why: 'The single plainest measure of whether a storm passes in hours or in days.'
    },
    {
      key: 'storms_per_year', label: 'Runoff events per year', term: 'Hydrograph',
      unit: 'events/y', dp: 0, good: null,
      what: 'The number of separately identifiable storm hydrographs a year in the flow record.',
      why: 'Sets how many events a storm-sampling programme has to cover to represent the year.'
    },
    {
      key: 'nov_apr', label: 'Non-growing-season runoff', term: 'Non-growing season',
      unit: '% of annual', dp: 0, good: null,
      what: 'The share of the annual runoff volume leaving between November and April.',
      why: 'Export is concentrated in the non-growing season, when crops take up little water, evaporation is low and soils are wet or frozen. Practices and sampling that only operate in the growing season address the smaller half of the year.'
    },
    {
      key: 'runoff_share', label: 'Runoff ratio', term: 'Runoff ratio',
      unit: '%', dp: 0, good: null,
      what: 'Annual runoff depth as a percentage of annual precipitation.',
      why: 'A water-balance sanity check. In this region it should sit well under half; a value near or above one means the flow record, the rainfall record or the area is wrong.'
    },
    {
      key: 'tp_top10', label: 'TP load in the highest 10% of flows', term: 'Load',
      unit: '% of load', dp: 0, good: null,
      what: 'The share of the annual total phosphorus load delivered while discharge is in its highest decile.',
      why: 'The event-dominance signal. It is the reason grab samples on calendar visits under-estimate the load, and the reason storm sampling is not a refinement but a requirement.'
    },
    {
      key: 'dissolved_share', label: 'Dissolved fraction of total phosphorus', term: 'Dissolved reactive phosphorus',
      unit: '% of TP', dp: 0, good: 'low',
      what: 'Soluble reactive phosphorus as a percentage of total phosphorus: the share not bound to particles.',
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
      evidence: 'The monitoring here has not separated channel sources from field sources: the within-watershed stations measure concentration, not discharge, so they cannot be converted into contributions. Modelling has. SWAT modelling of Gully Creek attributed roughly half of the sediment reaching the outlet \u2014 about 1,313 of 2,537 tonnes a year \u2014 to channel erosion rather than to erosion on fields. If that holds, field practices alone have a ceiling.',
      evidence_status: 'established',
      evidence_ref: 'weg2018',
      intercepted_by: 'Bank stabilization, channel and floodplain restoration, livestock exclusion \u2014 and, indirectly, anything that lowers peak discharge, including berms.'
    }
  ],

  pathway_notes: [
    {
      heading: 'Why nitrate behaves differently from phosphorus',
      body: 'Nitrate is soluble and does not attach to soil, so it travels the subsurface pathway and arrives largely through tiles and shallow groundwater. Phosphorus attached to particles travels the surface pathway. This is why, in these records, storm size explains much of the variation in phosphorus between storms while the watershed itself explains far more of the variation in nitrate than storm size does: phosphorus is mobilized by the event, nitrate is supplied by the landscape. Settling removes constituents carried on particles; nitrate is in solution and is not subject to that mechanism. What a settling practice does to nitrate in these watersheds has not been measured here.',
      status: 'measured and established'
    },
    {
      heading: 'Cold-season export is the main event',
      body: 'Between 63% and 81% of the water leaves these watersheds from November to April, and at South Pine River 88% of the phosphorus does. At Garvey Glenn about 72% of storm rainfall runs off quickly in the cold season against 27% in the warm season — the same rain, more than twice the runoff — because crops are not transpiring, evaporation is low and soils are wet, frozen or snow-covered. Warming winters are expected to shift flow further toward the subsurface pathway and to change dissolved nutrient export in cold agricultural catchments.',
      status: 'measured and established',
      ref: 'hanke2024'
    },
    {
      heading: 'Effects do not add up from field to outlet',
      body: 'A concentration measured at a field edge is not a load, and a load reduction at a field edge is not a load reduction at the stream mouth. Between the two lie the fraction of the watershed treated, the delivery of material along the pathway, and storage in ditches and the channel that releases later. The within-watershed figures on this site are concentration ratios on matched days; converting them into contributions requires flow measurement at those stations, which does not yet exist. Combining practices also does not add: an upland practice changes the water and load arriving at a downslope practice, so the pair delivers less than the sum of the two alone.',
      status: 'established'
    },
    {
      heading: 'The area producing runoff is not the whole watershed, and it moves',
      body: 'Runoff is generated by the parts of a landscape that are saturated at the time, and those parts expand and contract through a storm and through the year. In Gully Creek, flow measured at 16 stations during six storms showed exactly this, and a model tracked the contributing area through each event. The consequence for management is direct: a practice placed where water is not generated does little, and the same practice can look effective in April and useless in July. It is also why runoff responds more to how wet the ground already was than to how hard it rained.',
      status: 'established',
      ref: 'golmohammadi2017'
    },
    {
      heading: 'Not all the sediment comes from fields',
      body: 'Sediment reaching a gauge has two origins: soil washed off fields, and soil taken from the bed and banks of the channel on the way down. Modelling of Gully Creek split them and attributed about half of the annual load at the outlet to channel erosion. Gully erosion in concentrated flow paths was separately identified as a significant contributor in both Gully Creek and Garvey Glenn. A programme built only of field practices is therefore working on part of the problem, and practices that lower peak discharge may help more than their sediment-trapping alone would suggest.',
      status: 'established',
      ref: 'weg2018'
    },
    {
      heading: 'Legacy stores delay the response',
      body: 'Phosphorus and nitrogen accumulated in soils, ditch sediments and shallow groundwater continue to supply the stream after management on the land improves. Time lags between a change in inputs and a change in stream concentration can run to decades, and they are longer where the subsurface store is larger. In these watersheds a practice signal would therefore have to emerge against two things at once: year-to-year variation in weather, and any ongoing release from the legacy store.',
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
      how: 'Ponds storm runoff in a field draw for a day or so and releases it slowly through a pipe. Particles settle, and the peak discharge reaching the channel is lowered \u2014 which modelling links to reduced channel erosion downstream, a second mechanism separate from settling.',
      local: '31 berms are on record in Garvey Glenn. Those with a recorded size treat about 18% of the land above the gauge, perhaps 38% counting the rest. Modelling of Gully Creek found reductions in channel erosion of roughly 10\u201330% in downstream main channels from the lower peak discharges.',
      local_status: 'measured and established'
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

  /* Replacement wording for generated glossary entries whose definitions used the
     site's earlier plain-language coinages. site_data.js is overwritten by the
     analysis package, so these are applied at load time rather than edited there. */
  glossary_overrides: {
    'Concentration': 'The mass of a substance per unit volume of water, in milligrams per litre. It describes the water at the moment of sampling and says nothing on its own about how much material is passing the gauge: that is the load, which is concentration multiplied by discharge.',
    'Flow-weighted mean concentration': 'The annual load divided by the annual water volume: the average concentration of all the water that passed, giving high flows their proper weight. Written FWMC. It is not the average of the samples, which would weight a quiet summer bottle the same as a storm peak.',
    'Load': 'The total mass carried past a point over a period, usually kilograms per year: concentration multiplied by discharge, summed over time. Loads respond strongly to how wet the year was, so they describe what the lake received rather than how the land is being managed.'
  },

  /* ------------------------------------------------------------------ *
   * 6. Glossary additions (merged with the generated glossary)
   * ------------------------------------------------------------------ */
  glossary_extra: [
    { term: 'Chemostatic', meaning: 'A constituent is chemostatic when its concentration barely changes however much water is moving, so the slope of concentration on discharge is close to zero. It is the signature of a constituent supplied steadily by the landscape between events rather than mobilised by the event itself. Nitrate is close to chemostatic at Gully Creek and Tricks Creek; phosphorus and sediment are mobilised everywhere.' },
    { term: 'Contributing area (unmapped)', meaning: 'Three of the six gauges here have no mapped drainage area. Without it, concentration and load can be reported but export per hectare cannot, so those watersheds cannot be ranked against the others for where to invest.' },
    { term: 'Baseflow index', meaning: 'The fraction of total streamflow that arrives between storms rather than during them, separated from the hydrograph. In tile-drained land it includes tile flow, so it is not a measure of groundwater alone.' },
    { term: 'Channel erosion', meaning: 'Soil detached from the bed and banks of the stream itself, rather than washed off a field. SWAT modelling of Gully Creek estimated that about half the sediment reaching the outlet comes from this source, which sets a ceiling on what field practices alone can achieve.' },
    { term: 'Concentration\u2013discharge (C\u2013Q) relation', meaning: 'How concentration changes as discharge rises and falls. Its slope says whether a constituent is mobilized by the event or diluted by it, and the loop it traces through a storm (hysteresis) points to how far the source sits from the channel.' },
    { term: 'Discharge', meaning: 'The volume of water passing the gauge per unit time, usually in cubic metres per second. The site also calls this flow.' },
    { term: 'Exceedance frequency', meaning: 'The share of samples above a stated value, such as a water quality objective. It depends on when the samples were taken: a storm-weighted programme will report a higher exceedance frequency than a calendar-based one on the same stream.' },
    { term: 'Flow contributing area', meaning: 'The part of a watershed actually delivering runoff to the channel at a given moment. It expands as the ground wets up during a storm and shrinks between storms, so it is not the same as the mapped drainage area.' },
    { term: 'Gully erosion', meaning: 'Erosion in concentrated flow paths deep enough to cut a visible channel across a field. Modelling of Gully Creek and Garvey Glenn identified it as a significant contributor to downstream sediment, distinct from sheet and rill erosion on the field surface.' },
    { term: 'Percentile', meaning: 'A value below which a given share of the samples fall. The 10th percentile is exceeded by nine samples in ten, the median by five, the 90th percentile by one. Reporting all three shows the spread that a single average hides.' },
    { term: 'Primary indicator', meaning: 'A direct measurement of environmental condition, such as streamflow, nutrient concentration or soil organic matter. Primary indicators say what is actually happening, but in water they can take many years to show a trend.' },
    { term: 'Secondary indicator', meaning: 'An indirect measure, usually of implementation rather than outcome: hectares under a practice, the share of farms adopting it, vegetative cover, drainage intensity. Secondary indicators give annual feedback, but on their own they cannot show whether the water improved.' },
    { term: 'Soluble reactive phosphorus (SRP)', meaning: 'The dissolved, immediately available form of phosphorus, measured on a filtered sample. Also reported as dissolved reactive phosphorus (DRP). It does not settle out, and it is the fraction algae can take up directly.' },
    { term: 'Total suspended solids (TSS)', meaning: 'The mass of solid material carried in suspension, in milligrams per litre. Mostly soil particles here, together with the phosphorus attached to them.' },
    { term: 'Variable source area', meaning: 'The idea that runoff is generated by the parts of a watershed that are saturated at the time, and that those parts move and change size through a storm and through the year. It is why the same rainfall produces very different runoff in April and in July.' },
    { term: 'Water and sediment control basin (WASCoB)', meaning: 'An earth berm built across a field draw that ponds runoff and releases it slowly through a pipe. Besides settling sediment, it lowers the peak discharge reaching the channel, which modelling links to reduced channel erosion downstream.' },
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
    { term: 'Storm-event dominance', meaning: 'When most of the yearly load leaves in a small fraction of the time. Here the highest 10% of flows carry 62% to 90% of the phosphorus load, so a sampling programme that misses storms misses the load.' }
  ],

  /* ------------------------------------------------------------------ *
   * 7. References. DOIs are given where they have been confirmed.
   * ------------------------------------------------------------------ */
  references: [
    {
      id: 'hirsch1982', topic: 'Trend testing and flow adjustment',
      text: 'Hirsch, R.M., Slack, J.R., Smith, R.A. (1982). Techniques of trend analysis for monthly water quality data. Water Resources Research 18(1): 107-121.',
      doi: '10.1029/WR018i001p00107',
      used_for: 'The seasonal Kendall test and the flow-adjustment step used for every trend reported on this site.'
    },
    {
      id: 'hirsch1984', topic: 'Trend testing with serial dependence',
      text: 'Hirsch, R.M., Slack, J.R. (1984). A nonparametric trend test for seasonal data with serial dependence. Water Resources Research 20(6): 727-732.',
      doi: '10.1029/WR020i006p00727',
      used_for: 'The correction applied because successive months in a stream record are not independent of one another.'
    },
    {
      id: 'benjamini1995', topic: 'Testing many things at once',
      text: 'Benjamini, Y., Hochberg, Y. (1995). Controlling the false discovery rate: a practical and powerful approach to multiple testing. Journal of the Royal Statistical Society Series B 57(1): 289-300.',
      doi: '10.1111/j.2517-6161.1995.tb02031.x',
      used_for: 'The correction applied across the 60 trend tests, which is why 4 of them survive and the rest are not reported as findings.'
    },
    {
      id: 'richards2003', topic: 'Minimum detectable change',
      text: 'Richards, R.P., Grabow, G.L. (2003). Detecting reductions in sediment loads associated with Ohio\u2019s Conservation Reserve Enhancement Program. Journal of the American Water Resources Association 39(5): 1261-1268.',
      doi: '',
      used_for: 'The minimum detectable change approach behind every detectability figure on this site: how large a change must be before a record of a given length and variability could show it.'
    },
    {
      id: 'meals2010', topic: 'Lag between practice and response',
      text: 'Meals, D.W., Dressing, S.A., Davenport, T.E. (2010). Lag time in water quality response to best management practices: a review. Journal of Environmental Quality 39(1): 85-96.',
      doi: '10.2134/jeq2009.0108',
      used_for: 'The lag options in the detectability tool, and the reason a practice effect is not expected to appear in full in the year it is built.'
    },
    {
      id: 'godsey2009', topic: 'Concentration-discharge behaviour',
      text: 'Godsey, S.E., Kirchner, J.W., Clow, D.W. (2009). Concentration-discharge relationships reflect chemostatic characteristics of US catchments. Hydrological Processes 23(13): 1844-1864.',
      doi: '10.1002/hyp.7315',
      used_for: 'The chemostatic reading of the concentration-discharge slopes, and the band within which a constituent is treated as near-chemostatic.'
    },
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
      id: 'weg2018', topic: 'Sediment sources and berm effects in Gully Creek',
      text: 'Watershed Evaluation Group (2018). SWAT modelling and assessment of agricultural BMPs in the Gully Creek watershed. Research report to Ausable Bayfield Conservation Authority, the Ontario Soil and Crop Improvement Association and OMAFRA, 118 pp. University of Guelph.',
      doi: null,
      doi_note: 'A partner report; no DOI. Request it from the conservation authority or the Watershed Evaluation Group.',
      used_for: 'The split of sediment at the Gully Creek outlet between field and channel sources, and the reduction in downstream channel erosion attributed to lower peak discharges from berms.'
    },
    {
      id: 'golmohammadi2017', topic: 'Flow contributing areas',
      text: 'Golmohammadi, G., Rudra, R., Dickinson, T., Goel, P., Veliz, M. (2017). Predicting the temporal variation of flow contributing areas using SWAT. Journal of Hydrology 547: 375-386.',
      doi: '10.1016/j.jhydrol.2017.02.008',
      used_for: 'That the area of a watershed actually producing runoff expands and contracts through a storm, demonstrated in Gully Creek with flow measured at 16 stations during six events.'
    },
    {
      id: 'lockett2024', topic: 'Tile drainage and seasonal flow regime',
      text: 'Lockett, B.R., Buttle, J.M., Leach, J.A., Liu, F., Sorichetti, R.J., Eimers, M.C. (2024). Agricultural intensification and urban expansion affect the seasonal flow regime in southern Ontario watersheds. Hydrological Processes 38(6): e15175.',
      doi: '10.1002/hyp.15175',
      used_for: 'That tile-drained watersheds have distinct flow regimes, and that intensifying drainage can increase stream flashiness in the non-growing season. Details transcribed from the Healthy Lake Huron indicators report rather than the original.'
    },
    {
      id: 'osmond2012', topic: 'What practice adoption alone can hide',
      text: 'Osmond, D.L., Meals, D.W., Sharpley, A.N., McFarland, M.L., Line, D.E. (2012). Lessons learned from the NIFA-CEAP: conservation practice implementation and adoption to protect water quality. NC State University, Raleigh, NC.',
      doi: null,
      doi_note: 'No DOI; details transcribed from the Healthy Lake Huron indicators report.',
      used_for: 'The Rock Creek case, where conservation tillage reduced total phosphorus losses but contributed to an increase in dissolved phosphorus losses, and where adoption figures alone would have given the wrong answer.'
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
  ],

  /* ------------------------------------------------------------------ *
   * 7b. Per-watershed quality checks and data requests.
   *     These are working notes for the conservation authorities, not public
   *     warnings. Each `check` is a question the project has raised and the
   *     authority can answer from its own records; each `need` is data that
   *     would lift what this record can support. Both are drawn from the
   *     feasibility assessment in the technical report, where the reason each
   *     analysis is rated as it is names what is missing.
   * ------------------------------------------------------------------ */
  watershed_notes: {
    gully: {
      partner: 'Ausable Bayfield Conservation Authority',
      checks: [
        ['The December 2021 step in the stage record', 'This is what scopes the headline figures at the top of this page: everything on the profile that depends on discharge describes the longer block, water years 2012\u20132021, and the two blocks are set side by side under \u201cYears used in the analysis\u201d. The recorded water level falls by about 0.11 m and one rating is applied throughout, so recorded flow falls with it: runoff goes from 722 mm a year and a baseflow index of 0.42 before the step to 332 mm and 0.16 after it, and the slope of the concentration\u2013discharge relation changes with them. Was it a rating shift, a datum change or a sensor reseat? The level-sensor, datum and rating history, with the manual discharge measurements around 17 December 2021, would decide which block is biased. Loads and yields change by about a factor of two on the answer, and roughly a decade of record could be rescaled rather than permanently qualified. Earlier modelling reports the same high runoff at the downstream gauge, so neither block can be assumed correct.'],
        ['Six years of flow that cannot be checked against water level', 'Between 26 October 2014 and 10 November 2020 the hourly water-level series is constant, or a straight line between distant points, while the edited flow series varies. The edited flow for those years therefore comes from a record that was not delivered, and cannot be verified here.'],
        ['Winter runoff above recorded precipitation', 'Runoff in the winter months is 169 to 194 per cent of gauge precipitation in the ONFARM water balance, and the annual runoff ratio before the step is 0.84. An unheated or unshielded rain gauge that under-records snowfall would produce this. Rain totals are used as recorded, so the runoff ratios on this page are upper bounds.'],
        ['Dissolved phosphorus from July 2024', 'Reactive phosphate reported by the provincial laboratory from July 2024 exceeds total phosphorus in about one sample in five, which usually means the sample was not filtered. The soluble reactive phosphorus series ends in June 2024.'],
        ['Sampling intensity has fallen', 'Results per water year fall from more than 150 in 2013\u20132016 to about 55 in 2021\u20132024. Every year from 2012 to 2025 still meets the load-grade rule, but the confidence interval of the annual load widens as the count falls.']
      ],
      needs: [
        ['Rating, datum and sensor history for GULGUL5, with the manual discharge measurements', 'Decides which block of the flow record is biased. Loads and yields change by about a factor of two on the answer, and a decade of record could be rescaled instead of qualified. The flow record at GULGUL2 after 2021, if one exists, would settle it from outside this gauge.'],
        ['The laboratory method code for reactive phosphate from July 2024', 'Says whether the result is filtered or unfiltered, and whether earlier samples can be re-reported. The dissolved phosphorus record currently ends in June 2024.'],
        ['The source of the edited flow series for 26 October 2014 to 10 November 2020', 'Six years of flow cannot be checked against stage without it.'],
        ['Rain-gauge type, snowfall or snow-course data, and air temperature after January 2024', 'Explains winter runoff above precipitation and allows a defensible water balance rather than an upper bound.'],
        ['Discharge at the tile outlet, field-edge and WASCoB stations', 'These stations are measured for concentration only. Adding discharge converts the only direct pathway evidence in the network from ratios into contributions.'],
        ['A dated, mapped inventory of practices beyond the 2012, 2017 and 2022 surveys', 'Needed before any change in the stream can be related to work on the land.']
      ]
    },
    garvey: {
      partner: 'Maitland Valley Conservation Authority',
      checks: [
        ['The rise in flow-adjusted nitrate', 'This is the one trend in the network supported by all three ways of testing, at +4.7 per cent a year over 2013\u20132026. The direction is consistent; the size is not. It warrants a check against the 2017 and 2022 land management surveys before it is reported outside the technical team.'],
        ['How samples were classed as storm-sampler or grab', 'Sample type was assigned by a timing rule \u2014 a sample within 24 hours of another is treated as a storm-sampler sample. On samples of known type the rule is right in 92 per cent of cases. Every grab-only trend test on this record inherits that uncertainty, including the check that qualifies the nitrate result.'],
        ['The two within-watershed flow records', 'Division Line North and South are flagged suspect throughout, with zero flow recorded for 13 and 30 per cent of hours. Nested analysis of flow and load inside the watershed is not possible while that stands.'],
        ['Dissolved phosphorus after June 2024', 'As at the other outlets, reactive phosphate from the provincial laboratory after June 2024 is treated as unfiltered, and the series used here ends in water year 2024.'],
        ['Logger time zone and rain-gauge type', 'Logger files are taken as Eastern Standard Time, and whether the rain gauge is heated is not recorded. Winter totals are probably low.']
      ],
      needs: [
        ['The 2017 and 2022 land management survey data, by field, with any tile-drainage mapping', 'Needed to interpret the rise in flow-adjusted nitrate and suspended solids. Without it the trend can be reported but not explained.'],
        ['Drainage areas for 18 berms and completion years for 11 practices', 'Completes the dated practice inventory, which is the main asset of this site for testing what practices achieve.'],
        ['The method code for reactive phosphate from the provincial laboratory after June 2024', 'The dissolved phosphorus record currently ends in 2024.'],
        ['Sample type for 2012\u20132020, the time zone of the logger files, and the rain-gauge type', 'Removes three assumptions from the analysis, including the timing rule the grab-only trend tests depend on.'],
        ['The status of the Division Line North and South flow records', 'Why they are suspect, and whether a corrected series exists. Would allow nested loads within the watershed.'],
        ['A comparison catchment or an upstream control station', 'Without one, a before-and-after change at the outlet cannot be attributed to the practices.']
      ]
    },
    tricks: {
      partner: 'Ausable Bayfield Conservation Authority',
      checks: [
        ['The decline in phosphorus and suspended solids', 'Storm-sampler samples fall from 113 a year in 2013\u20132017 to none in 2024\u20132025. The apparent decline disappears when grab samples are tested alone, which identifies it as the end of event sampling rather than a change in the stream. Water years 2024 and 2025 still pass the load-grade rule, but their loads rest on a concentration\u2013discharge relation built in earlier years.'],
        ['No drainage area for gauge B8-1', 'The longest flow record in the network cannot be converted to runoff depth, runoff ratio or yield, and cannot support a model set-up, because the area draining to the gauge is not held.'],
        ['The rain record', 'There is no rain for 2023 and about ten weeks of 2024; 13.5 per cent of days were filled from Gully Creek. Annual totals for 2019\u20132022 are 15 to 30 per cent below Gully Creek, 8 km away, so under-catch or outages are likely.'],
        ['Results below detection', '8 per cent of results are below the detection limit. Reporting limits by period and laboratory are needed before the upward tendency in dissolved phosphorus is taken further.'],
        ['Sample times in the daylight-saving months', 'Unlabelled times were moved back one hour, on the evidence of the database export for Gully Creek. That is an inference, and it affects how storm samples pair with hourly flow.']
      ],
      needs: [
        ['A catchment boundary or drainage area for gauge B8-1, or an elevation model', 'Unlocks runoff depth, yields and a model set-up for the longest record in the network.'],
        ['Whether storm-based sampling has ended or will resume, and the protocol since 2022', 'Loads after 2023 cannot be verified against event samples.'],
        ['Reporting and detection limits for dissolved reactive phosphorus, by laboratory and period', 'The upward tendency in soluble reactive phosphorus depends on them.'],
        ['Rain data for 2023\u20132024 and the gauge type', 'Fills the largest rain gap in the network.'],
        ['Any land management, tile-drainage or practice information, and the rating and discharge-measurement history', 'None is held. No management question can be asked of this record until some exists.']
      ]
    },
    southpine: {
      partner: 'Saugeen Valley Conservation Authority',
      checks: [
        ['How few years can carry a load', 'Water years 2016 and 2017 meet the load-grade rule and 2013 and 2018 are indicative. Since water year 2021 the record holds nine or fewer samples a year, all grab samples. This watershed contributes to the comparison of concentrations and of the 2016\u20132018 loads, and drops out of any reporting of recent change.'],
        ['Four years of flow that cannot be used', 'Water years 2014, 2015, 2019 and 2025 hold less than 90 per cent measured flow and are set aside; 4.8 per cent of days were filled from Garvey Glenn for volumes.'],
        ['Records that had to be cleaned before use', 'The delivery held 2,372 exact duplicate rows, results for a collection site that cannot be placed, and 64 total phosphorus values above 5 labelled mg/L in the 2018\u20132020 sheets, which were treated as \u00b5g/L. Each of those decisions is reversible if the authority can confirm the right reading.'],
        ['Nitrate behaves differently here', 'Median nitrate falls to about 0.3 mg/L in August and September and rises above 5 mg/L from November to June. The driver model for nitrate has no predictive skill in years left out of the fit, so the nitrate load estimate is the weakest of the four at this outlet.']
      ],
      needs: [
        ['A catchment boundary or drainage area for gauge Q15', 'Unlocks runoff depth, runoff ratio and yield.'],
        ['Whether storm-based sampling stopped after 2020 and whether it can resume, and any samples for 2021\u20132026 not yet delivered', 'Without recent event samples this watershed cannot be included in trend reporting at all.'],
        ['The cause of the flow gaps in 2014, 2015, 2019 and 2025, and whether any can be recovered', 'Four of fifteen years are currently unusable.'],
        ['The identity of collection site 8010300102, and the unit of total phosphorus in the 2018\u20132020 sheets', 'Recovers results that are currently set aside or converted on inference.'],
        ['Land management, tile-drainage and practice information, and the rain-gauge type', 'None is held.']
      ]
    },
    shashawandah: {
      partner: 'St. Clair Region Conservation Authority',
      checks: [
        ['Recorded flow declines without a decline in rain', 'One rating table was delivered without validity dates, and the period coded suspect from mid-2019 to mid-2021 sits in the middle of the decline. Whether the decline is real decides every flow-adjusted trend and every load at this outlet.'],
        ['All flow is provisional', '5,342 hours carry a flow value with no water level behind it, most of them in 2024. Those are agency fills and are not used for storm analysis. Water years 2015 and 2019 are not usable.'],
        ['Sample times reported as midnight', '174 phosphorus results were exported with a time of 00:00 and are paired with the noon flow. On storm days that can be wrong by a wide margin, and it is the probable reason the driver model explains little of the variance here.'],
        ['Dissolved phosphorus from 2021', 'From 2021 the export holds unfiltered reactive phosphate only, which is kept separately. Soluble reactive phosphorus is analysed for 2013\u20132019.'],
        ['How thin the middle of the record is', 'Water years 2019\u20132021 hold 18 samples in total. Load-grade years are 2014, 2017, 2018 and 2022; 2016 and 2023\u20132025 are indicative.']
      ],
      needs: [
        ['The rating history for SC-0028-01 with validity dates, the manual discharge measurements, and the status of the period coded suspect from mid-2019 to mid-2021', 'Decides whether the decline in recorded flow is real. Every flow-adjusted trend and every load here depends on it.'],
        ['Gauge coordinates, the contributing area, and final rather than provisional flow', 'Unlocks runoff depth and yield, and removes the provisional qualifier from the whole record.'],
        ['Sampling times for the grab samples', 'Sharpens every concentration\u2013discharge relation in this record, and would test whether the midnight timestamps are the reason the drivers explain so little.'],
        ['How flow was produced where no water level exists in 2024, and the meaning of quality codes 200 and 254', 'Decides whether 2024 can carry a load estimate.'],
        ['Whether filtered reactive phosphate was discontinued after 2020 or changed method', 'Decides whether dissolved phosphorus can be reported for recent years at all.'],
        ['Land management surveys and stewardship projects referenced to the gauge catchment, and an elevation model', 'Allows the record to be related to management, and a model to be set up.']
      ]
    }
  },

  /* ------------------------------------------------------------------ *
   * 8. What the monitoring record has made possible.
   *    Every entry here is a published paper, thesis or partner report that
   *    used these watersheds. Details were read from the documents themselves;
   *    DOIs are given only where the document prints one.
   * ------------------------------------------------------------------ */
  publications: {
    intro: 'A monitoring record is not an end in itself. Its value is what it lets other people work out. The flow, rainfall and water quality measured in these watersheds have been used to build and test watershed models, to locate the fields that contribute most, to cost conservation practices against the reductions they achieve, and to describe the ecology the streams support. The work below would not exist without the records, and the decisions it informs would otherwise rest on assumption.',
    chain: [
      ['Measure', 'Flow, rainfall and water quality at a gauge, and at tile outlets, field edges and berms within the watershed.'],
      ['Calibrate', 'A watershed model is adjusted until it reproduces the measured record, then tested against years it has never seen.'],
      ['Explain', 'The calibrated model separates what monitoring cannot: field versus channel sources, surface versus tile pathways, the area actually contributing runoff at a given moment.'],
      ['Compare', 'Practice scenarios are run against a baseline and costed, so options can be ranked by reduction achieved per dollar rather than by reputation.'],
      ['Target', 'Critical source areas are identified, so effort goes where a nutrient source meets a pathway that delivers it.']
    ],
    groups: [
      {
        name: 'Watershed modelling and practice evaluation',
        note: 'These used the monitoring record to build models of the watersheds and to test what conservation practices achieve.',
        items: [
          { cite: 'Yang, W., Liu, Y., Simmons, J., Oginskyy, A., McKague, K. (2013). SWAT modelling of agricultural BMPs and analysis of BMP cost effectiveness in the Gully Creek watershed.', outlet: 'Research report to Ausable Bayfield Conservation Authority and the Ontario Ministry of Agriculture and Food', kind: 'report', watershed: 'Gully Creek', doi: null,
            contribution: 'The first cost-effectiveness analysis for the watershed. It found that water and sediment control basins reduce the peak discharge reaching the channel, and through that reduce channel erosion downstream — a mechanism separate from settling sediment on the field.' },
          { cite: 'Watershed Evaluation Group (2018). SWAT modelling and assessment of agricultural BMPs in the Gully Creek watershed. 118 pp.', outlet: 'Research report to Ausable Bayfield Conservation Authority, the Ontario Soil and Crop Improvement Association and OMAFRA, University of Guelph', kind: 'report', watershed: 'Gully Creek', doi: null,
            contribution: 'Separated the sediment arriving at the outlet into its sources: of about 2,537 tonnes a year, roughly half was attributed to channel erosion rather than to erosion on fields. It also found that reductions in channel erosion of 10–30% in the main channels followed from the lower peak discharges that berms produce.' },
          { cite: 'Watershed Evaluation Group (2023). Modelling report – Gully Creek.', outlet: 'ONFARM modelling report, University of Guelph', kind: 'report', watershed: 'Gully Creek', doi: null,
            contribution: 'Built and calibrated an IMWEBs model of the watershed against flow, sediment, phosphorus and nitrogen at four monitoring sites, then used it to assess existing and additional practices with a cost–benefit and cost-effectiveness analysis.' },
          { cite: 'Watershed Evaluation Group (2023). Modelling report – Garvey Glenn.', outlet: 'ONFARM modelling report, University of Guelph', kind: 'report', watershed: 'Garvey Glenn', doi: null,
            contribution: 'The equivalent model for Garvey Glenn, using the dated inventory of berms and grassed waterways that makes this watershed the strongest site for testing what practices achieve.' },
          { cite: 'Sharma, P.S. (2022). Evaluation of best management practices to reduce phosphorus and sediment loading in Gully Creek watershed using SWAT. MSc thesis.', outlet: 'Department of Bioresource Engineering, McGill University', kind: 'thesis', watershed: 'Gully Creek', doi: null,
            contribution: 'An independent SWAT calibration of the watershed and assessment of practice options, reported against the standard Nash–Sutcliffe, PBIAS and R² criteria.' },
          { cite: 'Talbot, M., McGuire, O., Olivier, C., Fleming, R. (2016). Parameterization and application of agricultural best management practices in a rural Ontario watershed using PCSWMM.', outlet: 'Journal of Water Management Modeling C400', kind: 'paper', watershed: 'Rural Ontario', doi: '10.14796/JWMM.C400',
            contribution: 'Showed how practices can be represented in a hydraulic model where tile drains and ditches, rather than overland flow alone, carry the water — the situation in every watershed on this site.' }
        ]
      },
      {
        name: 'Hydrological and erosion processes',
        note: 'These used the records to work out how water and sediment actually move through these landscapes.',
        items: [
          { cite: 'Golmohammadi, G., Rudra, R., Dickinson, T., Goel, P., Veliz, M. (2017). Predicting the temporal variation of flow contributing areas using SWAT.', outlet: 'Journal of Hydrology 547: 375–386', kind: 'paper', watershed: 'Gully Creek', doi: '10.1016/j.jhydrol.2017.02.008',
            contribution: 'Used flow observed at 16 stations during six storms to show that the area of the watershed actually contributing runoff expands and contracts through an event. Runoff comes from the parts of the landscape that are saturated at the time, not uniformly from the mapped area — which is why the same rainfall gives very different runoff in April and July.' },
          { cite: 'Shrestha, N.K., Rudra, R.P., Daggupati, P., Goel, P.K., Shukla, R. (2021). A comparative evaluation of the continuous and event-based modelling approaches for identifying critical source areas for sediment and phosphorus losses.', outlet: 'Journal of Environmental Management 277: 111427', kind: 'paper', watershed: 'Ontario', doi: '10.1016/j.jenvman.2020.111427',
            contribution: 'Compared a continuous model (SWAT) with an event-based one (AGNPS) for locating critical source areas, and found that the choice of model and of threshold changes which fields are flagged. Targeting is not a single objective answer; it depends on method, and the method should be stated.' },
          { cite: 'Allataifeh, N., Rudra, R., Daggupati, P., Goel, P., Prasher, S., Shukla, R. (2026). Spatiotemporal variability in the C-factor: validation and comparative evaluation of NDVI and RUSLE2 C-factor estimation approaches.', outlet: 'Hydrology 13: 125', kind: 'paper', watershed: 'Gully Creek', doi: '10.3390/hydrology13050125',
            contribution: 'Tested whether satellite vegetation indices can stand in for field-based cover and management factors in erosion estimates. In Gully Creek the agreement was not close enough to rely on, which matters for anyone hoping to map erosion risk from imagery alone.' }
        ]
      },
      {
        name: 'Decision-support tools',
        note: 'These turned the modelling into something partners can use without being modellers.',
        items: [
          { cite: 'Shao, H., Yang, W., Lindsay, J., Liu, Y., Yu, Z., Oginskyy, A. (2017). An open source GIS-based decision support system for watershed evaluation of best management practices.', outlet: 'Journal of the American Water Resources Association 53(3)', kind: 'paper', watershed: 'Gully Creek', doi: '10.1111/1752-1688.12521',
            contribution: 'Built the WEBs system on the Gully Creek watershed, coupling a farm economic model, SWAT and an optimization model inside open-source GIS. It lets a user build practice scenarios and see cost, water quantity and water quality effects at field, subbasin and watershed scale, and find the best placement under a budget or a target.' }
        ]
      },
      {
        name: 'Ecology',
        note: 'What the streams support, which is part of why their condition matters.',
        items: [
          { cite: 'Lamothe, K.A., Drake, D.A.R. (2025). Abundance estimates and habitat associations for two least-disturbed redside dace (Clinostomus elongatus) populations in tributaries of Lake Huron (Ontario, Canada).', outlet: 'Canadian Journal of Fisheries and Aquatic Sciences 82: 1–11', kind: 'paper', watershed: 'Gully Creek', doi: '10.1139/cjfas-2024-0304',
            contribution: 'Gully Creek supports one of the few Canadian populations of redside dace, an endangered species, in an area unaffected by the urbanization that caused losses elsewhere in its range. Water quality and channel condition in these watersheds are therefore habitat questions as well as nutrient ones.' }
        ]
      },
      {
        name: 'Programme reporting and indicators',
        note: 'How the monitoring itself is used and what should be measured alongside it.',
        items: [
          { cite: 'Van Esbroeck, C., Veliz, M. (2025). Water as an ecosystem indicator: recommendations for the Healthy Lake Huron initiative.', outlet: 'Healthy Lake Huron, March 2025', kind: 'report', watershed: 'All five', doi: null,
            contribution: 'Sets out the distinction between primary indicators, which measure environmental condition directly, and secondary indicators, which measure implementation. It recommends maintaining and strengthening the monitoring network, and developing secondary indicators jointly with the agricultural sector so that farmers get annual feedback while the water record accumulates.' }
        ]
      }
    ],
    settled: [
      'That export is event-driven and cold-season weighted, and that a fixed-interval sampling programme will under-estimate it.',
      'That the area contributing runoff is variable, not fixed, so practices and targeting have to account for where water is actually generated.',
      'That a substantial share of the sediment reaching the Gully Creek outlet is channel-derived, which limits what field practices alone can deliver.',
      'That berms act on the channel as well as the field, by lowering peak discharge.',
      'That practice scenarios can be costed and ranked, rather than argued about.'
    ],
    unsettled: [
      'What the practices built so far have actually achieved at the outlet. No record here is long enough or precise enough to show an effect of the size expected.',
      'How much of the load each within-watershed source contributes, which needs discharge measured at those stations and not only concentration.',
      'Which critical source areas to prioritise, given that the answer depends on the model and threshold chosen.',
      'Whether satellite-derived erosion mapping is reliable enough here to substitute for field data.'
    ]
  }

};
