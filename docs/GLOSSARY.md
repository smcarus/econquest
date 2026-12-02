# Glossary

Plain-language explanations of the terms and figures EconQuest shows. Each entry says what the thing is, why it matters, and how to read it. The same text appears in the app under "What is this?" next to each figure, and in Menu > User manual > Glossary.

Nothing here is a figure for any country. Where the app has no live or official value it shows "Missing" with the reason, never a number from this page.

_Written from src/data/glossary.ts by `npm run docs:glossary`. Edit that file, not this one._

## Growth and jobs

### GDP (gross domestic product)

The value of everything a country produces in a year: goods, services and buildings, added up in money terms.

**Why it matters.** It is the standard measure of the size of an economy. Many other figures (debt, the budget, the current account) are shown as a share of GDP so countries of different sizes can be compared.

**Limits.** GDP measures output, not well-being. It says nothing about how income is shared, and it is revised for years after first release.

### Real GDP growth

How much more (or less) the economy produced this year than last year, after removing the effect of rising prices.

**Why it matters.** Growth drives jobs, wages and tax revenue. When growth is strong a government can carry more debt; when it falls, unemployment usually rises and budgets weaken.

**How to read it.** Above zero means the economy grew; below zero means it shrank. Two quarters of shrinking in a row are often called a recession. For fast-growing emerging economies, 4 to 6% a year is common; for rich economies, 1 to 2% is normal.

**Limits.** The app shows the IMF World Economic Outlook figure, which is a yearly number published twice a year and partly a forecast for the current year.

### Unemployment rate

The share of people who want a job and are looking for one but do not have one.

**Why it matters.** It is the most direct sign of hardship in the economy. Rising unemployment cuts spending, lowers tax revenue and often raises political pressure on the government.

**How to read it.** Higher is worse. What counts as normal differs a lot by country, so compare a country with its own past rather than with others.

**Limits.** People who have given up looking, or work informally, are not counted, so in many emerging economies the rate understates how many people lack decent work.

### Youth unemployment

The share of young people aged 15 to 24 who want a job and are looking for one but do not have one.

**Why it matters.** Young people are usually the first to lose work and the last to find it. Many young people out of work for a long time has often come before protests and unrest.

**How to read it.** Higher is worse. It is normally about twice the overall unemployment rate, so compare it with the country's own past.

**Limits.** This is the International Labour Organization's modelled estimate: where a country has not run a labour survey for a year, a model fills the gap. Students not looking for work are not counted as unemployed.

### Labour force participation

The share of people aged 15 and over who are working or looking for work.

**Why it matters.** An economy grows faster when more people work. A low or falling rate can mean people have given up looking, or that many women are kept out of paid work.

**How to read it.** Higher means more people take part in paid work. Most countries are between 50% and 75%. Ageing pulls it down, because retired people are counted.

**Limits.** This is the International Labour Organization's modelled estimate, so years without a survey are filled by a model. Unpaid work at home is not counted.

### Poverty rate (international poverty lines)

The share of people living on less than a fixed amount a day, the poverty line. The World Bank uses one line for extreme poverty and two higher lines that fit lower-middle-income and upper-middle-income countries. The amounts are in dollars at purchasing power parity, so a dollar buys the same in every country.

**Why it matters.** It shows how many people a policy change, a price rise or a crisis can push into hardship, which matters most in the poorest countries.

**How to read it.** Higher is worse. The lowest line measures extreme poverty; the higher lines show how many people are still poor by the standards of richer developing countries. The app shows the dollar amount, the survey year and whether the survey measured income or consumption.

**Limits.** It comes from household surveys that many countries run only every few years, so the latest figure can be old. The World Bank moves the lines from time to time when it updates price comparisons, so figures from before and after a change are not directly comparable.

### Industrial production, retail sales and the monthly unemployment rate

Three figures published every month. Industrial production measures how much mines, factories and power plants turn out. Retail sales measure how much shops sell. The unemployment rate is the share of people who want a job and are looking for one but do not have one.

**Why it matters.** GDP comes out only every three months and late. These monthly figures arrive four to eight weeks after the month, so they show sooner whether the economy is speeding up or slowing down. Central banks and markets react to them.

**How to read it.** Industrial production up 2% on a year earlier means factories produced 2% more than in the same month last year. A change on the month of -0.5% is a small fall from the month before; single months jump around, so look at several. An unemployment rate rising from 4.1% to 4.6% in a year usually means the economy is cooling.

**Limits.** From Eurostat (EU members and Turkey), the US Federal Reserve, Census Bureau and BLS, the UK Office for National Statistics and Brazil's IBGE; other countries read Missing. US retail sales are in dollars and include price rises; the others are volumes. The UK and Brazil unemployment rates cover three months to the month named. For Brazil the source does not say whether the series are seasonally adjusted, so no change on the month is shown.

### Wage growth, nominal and real

How much average monthly pay of employees changed on the year before. Nominal growth is the change in money terms. Real growth takes out inflation: it is how much more (or less) that pay can buy.

**Why it matters.** Real wages tell you whether workers are getting better or worse off. Pay rising faster than prices supports spending; pay falling behind prices squeezes households and can feed strikes and protests. Central banks watch nominal pay because fast pay rises can keep inflation high.

**How to read it.** Nominal 8% with inflation 6% is real growth of about 2%: people can buy a little more. Nominal 5% with inflation 9% is real growth of about -4%: pay buys less than a year ago, even though the number on the payslip went up.

**Limits.** From ILOSTAT, the International Labour Organization's statistics, yearly. Many countries outside the OECD report earnings only every few years, so the latest year may be old, and some have none. The app works out real growth itself, from nominal growth and the World Bank's consumer price inflation for the same year, and leaves growth Missing when the ILO marks a break in the series.

### House prices, real and nominal

How much residential property prices changed on the same quarter a year earlier, from the BIS (Bank for International Settlements), which collects them from central banks and statistics offices. Nominal is the change in local currency; real takes out consumer price inflation.

**Why it matters.** Homes are most households' largest asset and banks' largest group of loans. Fast real rises can signal a credit boom; sharp falls hit household wealth, construction and bank balance sheets. Central banks watch them when setting interest rates.

**How to read it.** Real rises of more than about 10% a year for several years have often come before banking trouble. Nominal prices can rise while real prices fall when inflation is high.

**Limits.** Quarterly, a quarter or two late, and covering about 60 countries. Each country measures prices its own way (some only big cities, some only new homes), so compare changes over time within a country rather than levels across countries.

### Sector balances

How much each part of the economy saves minus what it spends on investment, as % of GDP: the government, the private sector (households and firms together) and the rest of the world. By accounting they add up: the government balance plus the private balance equals the current account, and the rest of the world lends the country whatever the current account is short.

**Why it matters.** They show who is borrowing. If the government runs a deficit, someone has to lend to it: either the private sector saves more, or foreigners lend. A private sector that borrows heavily for years, as before many housing crashes, or a country that relies on foreign lending, can be a warning sign.

**How to read it.** A private balance below zero means households and firms together invest more than they save, so they are borrowing. A foreign balance above zero means the rest of the world is lending to the country (a current account deficit).

**Limits.** The app reads the government balance (IMF Fiscal Monitor) and the current account (IMF WEO) for the same year and works out the private balance as what is left, so it also takes in measurement errors and differences between the two datasets. It is a rough reading, not a measured figure. Recent years can be IMF estimates or projections.

### Household and company debt

Everything households and non-financial companies owe to all lenders (banks, bond investors, lenders abroad and others), as % of GDP, from the BIS (Bank for International Settlements) total credit statistics.

**Why it matters.** High or fast-rising private debt makes an economy fragile: when rates rise or incomes fall, borrowers cut spending to keep up payments, and loan losses can hit banks. Many banking crises followed years of fast growth in private debt.

**How to read it.** Household debt above about 80% of GDP and company debt above about 90% are often treated as high. A rise of 10 points or more in a few years matters more than the level alone.

**Limits.** Quarterly, a quarter or two late, and for about 40 economies. It includes loans and debt securities at market value, adjusted for breaks in the series; it does not net off what borrowers hold in savings.

### Greenhouse gas emissions per person

All the greenhouse gases a country emits in a year (carbon dioxide, methane, nitrous oxide and others), turned into the amount of carbon dioxide that would warm the planet as much, divided by the number of people.

**Why it matters.** It shows how carbon-heavy the economy is. Countries with high emissions per person face larger costs from carbon prices, border carbon taxes such as the EU's, and the move away from coal, oil and gas.

**How to read it.** The world average is about 6 to 7 tonnes. Rich, coal-heavy or oil-producing countries are often 10 to 20 tonnes or more; many poorer countries are under 2.

**Limits.** From the EU's EDGAR database via the World Bank, yearly and a year or two late. It leaves out emissions and removals from land use and forests, which matter a lot for countries such as Brazil and Indonesia. It counts where goods are made, not where they are used.

### Renewable share of energy use

The share of the energy people and businesses finally use (for heat, transport, power and cooking) that comes from renewable sources: hydro, wind, solar, geothermal and wood and other biomass.

**Why it matters.** Countries that rely on their own renewables import less fuel, so they are less exposed to oil and gas price jumps.

**How to read it.** Higher means less reliance on coal, oil and gas. In some poorer countries it is high because many households cook with wood, not because of wind and solar.

**Limits.** The UN figure for Sustainable Development Goal 7, via the World Bank, yearly and two or three years late. It includes traditional wood and charcoal.

### Energy mix

How a country's total energy supply splits between coal, oil, gas, nuclear power and renewables.

**Why it matters.** It shows which fuel prices move the country's costs and how far it has to go to cut emissions. A country running mostly on imported oil and gas is hit hard when their prices jump.

**How to read it.** A large oil and gas share means exposure to their prices; a large coal share means high emissions per unit of energy; a large renewables or nuclear share means less exposure to fuel prices.

**Limits.** From Our World in Data's energy file, based on the Energy Institute's Statistical Review of World Energy, which lists about 80 countries one by one. The Energy Institute allows private, non-commercial use only, so the app downloads the file on your computer and never ships it. Yearly, with the year shown.

### Age dependency ratio

How many children (under 15) and older people (over 64) there are for every 100 people of working age (15 to 64).

**Why it matters.** Fewer working-age people for each child or retired person means less income to pay for schools, pensions and health care. It changes slowly but shapes budgets for decades.

**How to read it.** Higher means more dependants for each working-age person. Young, fast-growing countries are high because of children; ageing rich countries are rising because of older people.

**Limits.** It counts by age only, so it ignores who actually works: many people aged 15 to 24 are students and many over 64 still work.

### Gini index (inequality)

One number for how evenly income (or spending) is shared among households, from 0 (everyone has the same) to 100 (one household has everything).

**Why it matters.** Two countries with the same average income can feel very different to live in. High inequality can weaken support for reforms, and the same policy can help or hurt very different numbers of people.

**How to read it.** Higher means more unequal. Most rich European countries are around 25 to 35; parts of Latin America and southern Africa are above 50. The app shows the survey year and whether the survey measured income or consumption.

**Limits.** It comes from household surveys that many countries run only every few years, so the latest figure can be old. A consumption Gini usually reads lower than an income Gini, because spending is shared more evenly than income, so do not compare the two directly. Very rich households are often missed by surveys.

### Business and consumer surveys (not a PMI)

Each month the European Commission asks thousands of firms and households in every EU country how things are going and how they expect them to go. The answers are turned into confidence measures for industry, services and consumers, an overall Economic Sentiment Indicator and an Employment Expectations Indicator.

**Why it matters.** Surveys arrive weeks before official figures for output and jobs, so they are an early sign of where the economy is heading. They are free, unlike the purchasing managers' indexes (PMIs) that markets watch.

**How to read it.** The sentiment and employment indexes have a long-term average of 100: above 100 means more upbeat than usual. Confidence balances are the share answering "better" minus the share answering "worse"; watch whether they are rising or falling more than their level.

**Limits.** These are not PMIs: different questions, firms and scale (a PMI's dividing line is 50, not 100), so the two cannot be compared number for number. Moods can swing on news without a change in what people actually do. Only EU members are covered.

### Output gap

The difference between what the economy is producing and what it could produce over time without pushing up inflation, as a share of that potential.

**Why it matters.** A positive gap means the economy is running hot (firms and workers are stretched, prices tend to rise faster). A negative gap means spare capacity (idle workers and machines, inflation tends to ease).

**How to read it.** Above zero: running above its sustainable pace. Below zero: slack. It feeds the policy rule check (Taylor rule).

**Limits.** Potential output cannot be observed, only estimated, so the gap is uncertain and is often revised a lot. The app uses the IMF estimate and says so.

### Nowcast

An estimate of growth for the current quarter, made from monthly figures that come out before the official GDP number.

**Why it matters.** Official GDP arrives weeks or months after the quarter ends. A nowcast gives an early read.

**Limits.** It is a model estimate, labelled "model" in the app, and its track record is shown under Menu > Models & validation.

### GDP release

The day the statistics office publishes its first estimate of how much the economy grew in the last quarter.

**Why it matters.** The first estimate is the one markets and the central bank react to, even though it is often revised later.

### Weather anomaly (against the 1991-2020 normal)

How far a month's temperature or rainfall is from its normal: the average of the same calendar month over the 30 years 1991-2020 at the same place. The World Meteorological Organization uses 30-year averages like this as the standard reference.

**Why it matters.** A drought, a very wet season or a heatwave shows up first in harvests, food prices, power use and the budget. The anomaly shows how unusual a month was, so a 30 mm month in a desert and in a rain forest are not read the same way.

**How to read it.** Temperature: degrees above (warmer) or below (colder) normal. Rainfall: % of normal, where 100 is a normal month, 50 half the usual rain and 200 twice. A run of dry months matters more than one.

**Limits.** In the app the capital series is one grid cell at the capital (NASA POWER) and the country series is an average over the country (World Bank, CRU TS); each normal comes from its own series.

## Prices and inflation

### Households' expected prices (EU consumer survey)

In the same monthly European Commission survey, households are asked whether they expect prices to rise faster, at the same pace, more slowly, stay the same or fall over the next 12 months. The answer is a balance: the share expecting faster rises minus the share expecting slower rises or falls.

**Why it matters.** If people expect prices to keep rising, they may ask for higher pay and spend sooner, which can keep inflation up. Central banks watch these expectations closely.

**How to read it.** A higher balance means more households expect prices to rise faster. The app places the latest reading against the country's own history (a percentile) and shows the change over 12 months.

**Limits.** It is a balance of answers, not an inflation rate in percent, so it cannot be compared directly with market-implied inflation. Whether a rise comes before higher inflation is tested by the pre-registered inflation_expectations_lead test; until that test passes the app only describes the figure. Only EU members are covered.

### Core inflation

Inflation without the prices that jump around the most: food and energy. Statistics offices publish it beside the headline rate, which covers everything people buy.

**Why it matters.** Food and energy prices swing with harvests, weather and world oil prices, which a central bank cannot steer. Core inflation shows the slower trend underneath, which is what interest rates can affect.

**How to read it.** If core is close to headline, price rises are broad. If headline is well above core, food or energy are pushing it up and may fall back; if core is above headline, cheaper food or energy are hiding a firmer trend. The app shows both, how core moved over 3 months, and for EU members how many points food and energy add.

**Limits.** Definitions differ: Eurostat also leaves out alcohol and tobacco, BLS and the OECD do not. Food and energy still matter to households, so core is not a measure of the cost of living.

### CPI inflation

How fast the prices people pay for a typical basket of goods and services (food, rent, fuel, transport and so on) are rising, compared with a year earlier.

**Why it matters.** Inflation eats into wages and savings. It hits poorer households hardest because more of their income goes on food and energy. Central banks raise interest rates to bring it down.

**How to read it.** Higher means prices are rising faster. Most central banks aim for about 2 to 4% a year. Below zero (deflation) is also a warning sign, because it can mean weak demand.

**Limits.** The headline figure includes volatile food and energy prices, so a single month can jump for reasons that fade.

### Inflation target

The inflation rate a central bank has publicly promised to aim for, for example 3% with a band of 1 point either side.

**Why it matters.** It is the yardstick for judging whether inflation is a problem and whether interest rates are likely to go up or down.

### Inflation expectations

What households, firms, forecasters or markets think inflation will be in the future, from surveys or from bond prices.

**Why it matters.** If people expect high inflation they ask for higher wages and set higher prices, which can make inflation stick. Central banks watch expectations closely.

**How to read it.** Expectations close to the target mean people trust the central bank. Expectations drifting above the target are a warning sign.

### CPI release

The day the national statistics office publishes the latest inflation figure.

**Why it matters.** A surprise in either direction can move interest-rate expectations, the currency and bond prices on the day.

## Central banks and interest rates

### Policy rate

The interest rate the central bank sets. It is the anchor for what banks charge each other overnight, and through that for loans, mortgages and savings rates across the economy.

**Why it matters.** Raising it makes borrowing dearer, which slows spending and inflation and tends to support the currency. Cutting it does the opposite.

**How to read it.** Compare it with inflation: a rate well above inflation is tight (holding the economy back), a rate below inflation is loose (supporting it).

### Real interest rate

An interest rate minus inflation. It shows what borrowing really costs, or what saving really earns, once rising prices are taken into account.

**Why it matters.** It is a better guide to how tight policy is than the headline rate. A 10% rate with 12% inflation is still cheap money; a 5% rate with 1% inflation is expensive.

**How to read it.** Positive and high: tight, borrowing is costly, the currency tends to be supported. Negative: loose, savers lose money in real terms.

**Limits.** The app subtracts the latest inflation figure, which looks backwards; markets care about expected inflation, which is not always available. The row is labelled "model" because it is calculated here.

### Taylor rule (policy rule check)

A simple formula, proposed by the economist John Taylor in 1993, for where a central bank's interest rate "should" be given inflation, the inflation target and the output gap.

**Why it matters.** Comparing the actual rate with the formula gives a quick, transparent reading of whether policy looks tight, neutral or loose.

**How to read it.** Actual rate well above the rule: tight. Well below: loose. Within the band: neutral.

**Limits.** It is a rule of thumb, not a forecast of what the central bank will do. Central banks weigh many things the formula leaves out, such as the currency or financial stability. The app labels it "not validated".

### Rate decision

A scheduled meeting where the central bank announces whether it is raising, cutting or holding its policy rate.

**Why it matters.** Markets often move sharply on the day, especially when the decision differs from what was expected.

### Fed balance sheet and net liquidity

Everything the US Federal Reserve owns (mainly government bonds) and owes (mainly bank reserves and the US Treasury's cash account). "Net liquidity" is total assets minus the Treasury's account and the money parked at the Fed overnight (reverse repos).

**Why it matters.** When the Fed buys bonds it adds money to the financial system; when it shrinks its holdings it drains money. Because the dollar is the world's main currency, these changes can affect borrowing conditions everywhere, including emerging markets.

**How to read it.** Rising net liquidity: more money in the system. Falling: less.

**Limits.** Net liquidity is a popular market shorthand, not an official Fed measure. The app shows it only when all its parts are for the same Wednesday.

### Central bank assets

Everything a central bank owns: foreign reserves, government bonds and other securities, and loans to banks. The total is the size of its balance sheet.

**Why it matters.** When a central bank buys bonds (quantitative easing) or lends to banks in a crisis, its assets grow and it creates money to pay for them. A large or fast-growing balance sheet tells you how much the bank is supporting markets and the government.

**How to read it.** Charts and tools shows the BIS series as % of a year of GDP, which makes countries comparable, and in US dollars. Compare the change over a few years more than the level: some banks hold large reserves for long-standing reasons.

**Limits.** The dollar figure moves with the exchange rate. Accounting rules differ between central banks, and the BIS does not cover every country.

### Checks and balances

The people and bodies that can block or delay a government decision: for example a legislature controlled by another party, a second chamber, or coalition partners. The Database of Political Institutions counts them as veto players.

**Why it matters.** The more veto players, the harder a reform is to pass, but also the harder it is to reverse once passed. Fractionalisation and polarisation work the same way: a split, polarised legislature makes deals harder.

**How to read it.** In Policy review, Political feasibility (beside the options) shows the count for the latest year before the As of year, with fractionalisation, polarisation and years left in the term, from the DPI file you save. 1 means no veto player beyond the executive; higher means more.

**Limits.** The count is a rough guide from one coding team and is published with a delay (the 2020 edition ends in 2020). It leaves out courts, central banks, street protest and informal power.

## Government budget and debt

### Revenue and spending by level of government

How much of the money the state raises and spends goes through each level: central government, state or regional governments, local governments (cities, towns, districts) and social security funds, each as % of GDP.

**Why it matters.** In federal countries such as the United States, Germany, Brazil or India, states and cities spend a large part of the budget and can borrow on their own. A national budget cut or a debt problem can look very different once the other levels are counted, and policies such as schools or health are often run locally.

**How to read it.** Central 18%, state 10%, local 5% of GDP with "state and local 30% of the levels' total" means nearly a third of spending is done below central government. A country with no state or local figures is usually run from the centre, or only reports central government.

**Limits.** From Eurostat (EU members) and the IMF Government Finance Statistics, yearly and usually two or three years behind. Each level is counted before money passed between levels (grants to states, for example) is netted out, so the levels add up to more than general government; the share below central government is worked out from that sum and labelled so. Many countries report only central government to the IMF.

### World Bank projects and money paid out

The projects the World Bank is paying for in a country, such as roads, schools, clinics, power lines or budget support, with the amount committed and, for IDA credits and grants, the amount actually paid out so far.

**Why it matters.** A loan or grant signed is a promise; the money reaches people only as it is paid out. Projects that pay out slowly often face problems on the ground, such as buying land, awarding contracts or hiring staff, and the services they were meant to bring arrive late.

**How to read it.** Compare time gone with paid out: a project 60% through its planned life that has paid out 20% is well behind. Budget support loans pay out in one or two parts, so they are not compared this way.

**Limits.** From the World Bank's own project list and IDA statement of credits (CC BY 4.0). Paid-out figures cover IDA credits and grants only, not IBRD loans. Projects usually pay out slowly in their first years, and other donors' projects are not included.

### Budget credibility

How much of the budget parliament approved the government actually spent in the year, as % of that budget. Interest and spending paid for by outside project loans and grants are left out.

**Why it matters.** A budget is a promise about schools, clinics, roads and wages. When spending ends far below the budget, projects and services were usually cut during the year; far above, the budget was not a real limit. Ministries cannot plan, lenders trust the numbers less, and citizens cannot hold the government to what it said.

**How to read it.** 100% means the government spent exactly what was approved. PEFA, the international public finance review, grades the gap: A within 5%, B within 10%, C within 15%, D further. 82% means 18% less was spent than approved.

**Limits.** From PEFA assessments published by the World Bank (UN goal 16.6.1), so most countries have only the three years an assessment covered, or none. The grade shown is worked out by the app on the PEFA rule, not the official PEFA score. It says nothing about whether money moved between ministries during the year.

### Risk of debt distress (IMF/World Bank rating)

A rating the IMF and World Bank give each low-income country after a debt sustainability analysis: low, moderate, high, or already in debt distress.

**Why it matters.** It decides how much of their help comes as grants rather than loans, and lenders and governments read it as the official view of whether the debt can be paid.

**How to read it.** Low is best. "High" means a serious chance of trouble paying; "in debt distress" means the country is already behind on payments or restructuring. The date shows how old the analysis is.

**Limits.** It covers only countries that can borrow from the IMF's concessional fund, and each rating is only as recent as the latest analysis, which can be a year or more old.

### Debt Service Suspension Initiative (DSSI)

A pause, agreed by the G20 during the pandemic, on debt payments that the poorest countries owed to other governments, from May 2020 to December 2021.

**Why it matters.** Taking part freed money for health and support during the crisis. The paused payments were not cancelled; they fall due later, which still weighs on budgets.

**How to read it.** Shows whether the country took part. Forty-eight of the 73 eligible countries did.

**Limits.** Private lenders such as bondholders were asked to join but almost none did, so it covered only part of what countries owed.

### Common Framework (G20 debt treatment)

The G20's process, set up in 2020, for a low-income country to ask all its government lenders, including China, to restructure its debt together.

**Why it matters.** Applying is a sign the country cannot pay as agreed. Talks can take years, and while they go on the country usually cannot borrow from markets.

**How to read it.** Shows whether the country applied. As of 2024 four had: Chad, Zambia, Ethiopia and Ghana.

**Limits.** Applying says nothing about how far talks have gone or how much relief was given.

### Official lending from China

Loans that China's government and its state banks (such as China Development Bank and China Eximbank) committed to the country, added up from AidData's project records.

**Why it matters.** China became one of the largest lenders to poorer countries. Its loans are often not in other public debt figures, and they shape how a debt restructuring can go.

**How to read it.** The total since the first year in the file, and the amount in the most recent five years of the file, in US dollars.

**Limits.** These are amounts promised when each loan was signed, not money paid out or still owed. AidData builds them from public records, so some loans are missed, and the file stops a few years before today.

### Government debt to GDP

Everything the government owes, divided by the size of the economy in a year.

**Why it matters.** It shows how heavy the debt is compared with the income the country can tax to repay it. A higher ratio leaves less room to respond to a crisis and can make lenders nervous.

**How to read it.** Higher is a heavier burden. The IMF looks more closely at emerging economies above about 70% of GDP, but many rich countries carry more than 100% without trouble, because who lends, in which currency and at what rate matters as much as the level.

**Limits.** The IMF figure is general government gross debt: it does not subtract the government's own savings, and it may not include debts of state companies.

### Fiscal rule

A lasting limit on the government's budget, written in law or a treaty: for example a ceiling on debt, a floor under the deficit, or a cap on spending growth.

**Why it matters.** Rules are meant to stop debt from creeping up year after year and to make plans believable. Whether a country is near or past its limit shapes what it can do next.

**How to read it.** The Fiscal rules panel under Charts and tools shows the EU, WAEMU and CEMAC treaty limits with the latest IMF figure and the room left (negative means the limit is missed), and the national rules from the IMF Fiscal Rules Dataset you save, with the year each started.

**Limits.** The treaty bodies test their own figures, which can differ a little from the IMF ones. Many rules have escape clauses for recessions or disasters. National numeric limits are not checked, because the IMF describes them only in text.

### Primary balance

The government's budget result before interest payments on its debt: revenue minus spending, leaving interest out.

**Why it matters.** It shows whether the government's day-to-day policies (taxes and spending) are adding to the debt or paying it down, separate from the cost of past borrowing.

**How to read it.** A surplus (positive) means taxes cover spending other than interest. A deficit (negative) means the government borrows even before paying interest.

### Overall budget balance

The government's full budget result in a year: all revenue minus all spending, interest included.

**Why it matters.** A deficit has to be borrowed, so it adds to the debt. A surplus can pay debt down.

**How to read it.** Negative is a deficit. Deficits of a few percent of GDP are common; persistent large deficits push debt up quickly.

### Revenue and expenditure

Revenue is what the government takes in (taxes, fees, grants, income from state assets). Expenditure is what it spends (wages, pensions, investment, subsidies, interest).

**Why it matters.** Shown as a share of GDP, they reveal the size of the state and where a budget gap comes from.

### Tax revenue (central government)

The taxes the central government collects in a year, as a share of GDP.

**Why it matters.** Taxes pay for public services and debt. A low tax take limits what a government can spend or borrow, and raising it is often the slowest part of a reform.

**How to read it.** Higher means the state collects more. Many low-income countries collect under 15% of GDP; rich countries often 20 to 30% at central level, more once regions and social security are added.

**Limits.** This World Bank figure covers the central government only, so it is lower than the IMF revenue figure, which counts all levels of government and social security contributions. It is yearly and arrives a year or two late.

### Tax split (income, goods and services, trade)

How the central government's revenue is split between taxes on income and profits, taxes on goods and services (VAT, sales and excise taxes), and taxes on trade (mostly import duties).

**Why it matters.** It shows who bears the taxes and how stable they are. Income taxes rise more with income; goods taxes fall on everyone who buys; trade taxes depend on imports and shrink when tariffs are cut.

**How to read it.** Each is a share of central government revenue, so they need not add to 100 (fees, grants and social contributions make up the rest). A large trade share is common in poorer countries and is a risk if imports drop.

### Net interest paid

How much of the economy's yearly output goes on interest on government debt, after interest the government earns. The app works it out as the primary balance minus the overall balance for the same year.

**Why it matters.** Interest is money that cannot go on schools, hospitals or investment. When it climbs, budgets get squeezed and debt can start to feed on itself.

**How to read it.** Higher is a heavier burden: a bigger slice of what the economy produces goes to lenders each year.

**Limits.** Calculated here (labelled "model") and only shown when both IMF balances are for the same year.

### Interest payments (% of revenue)

The interest the central government pays on its debt in a year, as a share of the money it takes in.

**Why it matters.** It shows how much of each unit of revenue is gone before any school, road or salary is paid. When it climbs, governments often have to cut other spending or borrow more.

**How to read it.** Higher is worse. Under 10% is usually comfortable; above about 20% leaves little room and often comes before a debt crisis in emerging economies.

**Limits.** This World Bank figure covers the central government only. It is yearly and arrives a year or two late, so a recent rise in interest rates may not show yet.

### Public external debt by currency

How the government's debt to foreign lenders is split between currencies: US dollars, euros, yen, the IMF's SDR basket and others.

**Why it matters.** Debt owed in a foreign currency gets heavier when the local currency falls, because more local money is needed to pay each dollar. Countries that borrow mostly in dollars are hit hardest when the dollar is strong.

**How to read it.** The larger the share in one foreign currency, the more the debt depends on that exchange rate. SDR and multilateral loans are usually cheaper and longer, so a large SDR share often means much of the debt is owed to the IMF and development banks.

**Limits.** From the World Bank International Debt Statistics, which cover low- and middle-income countries only and arrive a year or more late. It covers public and publicly guaranteed debt owed abroad, not debt owed at home.

### Maturity of new public external loans

How many years, on average, the loans the government and its guaranteed bodies took from foreign lenders that year run before they are fully repaid.

**Why it matters.** Long loans spread repayments out and give time to recover from a bad year. Short loans must be refinanced often, which is risky when markets are nervous.

**How to read it.** Longer is safer. Loans from development banks often run 20 years or more; bonds and bank loans are usually shorter.

**Limits.** It covers only new loans that year, not all the debt already owed, so one large loan can move it a lot. Low- and middle-income countries only.

### Who holds government debt

The split of government debt by who owns it: foreign investors, local banks, the central bank, pension funds and others.

**Why it matters.** Foreign holders can sell quickly and push up borrowing costs; local banks that hold much government debt tie the banks' health to the government's.

**How to read it.** A large foreign share means more exposure to global market moods. A large share held by local banks means a debt problem can become a banking problem.

**Limits.** These are estimates by two IMF economists, built from many sources; the latest year is preliminary and is revised. They cover emerging and developing economies only, as shares of general government debt. The app reads them from the IMF workbook you download into data/local/imf-investor-base/.

### Interest rate minus growth (r minus g)

The real interest rate the government pays on its debt minus the real growth rate of the economy.

**Why it matters.** It decides whether debt grows on its own. If the interest rate is below growth, the debt ratio tends to fall even with a small deficit; if interest is above growth, the government must run a surplus just to stop the ratio rising.

**How to read it.** Negative helps; positive hurts, and the bigger the debt, the more it hurts.

**Limits.** The app approximates the interest rate from the 10-year yield and inflation, because the average rate actually paid on all government debt is not in a free feed.

### Balance that keeps debt stable

The primary balance (budget before interest) the government would need each year to keep debt from rising as a share of GDP, given today's interest rate, growth and debt level.

**Why it matters.** Comparing it with the actual primary balance shows how much the budget would have to change for debt to stop growing: the size of the adjustment.

**How to read it.** If the actual balance is below this figure, debt is on a rising path at today's rates.

**Limits.** A simple textbook calculation (labelled "model"), not an IMF or World Bank assessment.

### Debt sustainability and stress tests

A check of whether the government can keep paying its debts without a crisis. The app projects debt five years ahead with today's figures held still, then again with standard shocks: lower growth, higher interest rates, a weaker budget, and all three together.

**Why it matters.** It shows how fragile the debt path is. If one plausible shock sends debt sharply higher, the country has little room for bad luck.

**How to read it.** Compare the shocked paths with the baseline. A wide spread means the debt is sensitive to things the government does not control.

**Limits.** The projection holds today's figures fixed, so it is a "what if" exercise, not a forecast. The shock sizes are fixed and stated. It is much simpler than an IMF debt sustainability analysis and is not one.

### Gross financing need

How much the government must raise in a year: the budget deficit plus all debt that falls due and has to be repaid or rolled over.

**Why it matters.** Even a country with moderate debt can get into trouble if a lot falls due at once and lenders are nervous. The IMF treats above about 15% of GDP a year as a warning level for emerging economies.

**How to read it.** Higher means more dependence on lenders being willing to lend again each year.

### Debt falling due

Loans and bonds that must be repaid within a period, usually the next 12 months, by the government or the whole country.

**Why it matters.** These repayments must be paid from savings or new borrowing. A large amount falling due when markets are closed is a classic path to a debt crisis.

**How to read it.** Compare with FX reserves: if reserves cover the debt falling due, the country can pay even if lenders stop lending for a while.

**Limits.** QEDS (World Bank and IMF quarterly external debt statistics) and IDS (World Bank international debt statistics) cover debt owed to foreigners. Debt owed to local lenders in local currency is mostly not in a free feed.

### Government debt securities

Bonds and bills the government has sold to investors and not yet repaid. "International markets" means bonds sold abroad, usually in dollars or euros; "all markets" adds bonds sold at home.

**Why it matters.** Foreign-currency bonds are riskier for the borrower: if the local currency falls, the debt gets bigger in local money.

**Limits.** From the Bank for International Settlements (BIS), quarterly.

### Credit rating

A grade (such as AAA, BBB or B) that agencies like S&P, Moody's and Fitch give to a borrower for how likely it is to repay.

**Why it matters.** Many investors may only buy bonds rated BBB- or higher ("investment grade"), so a downgrade below that line can force selling and raise borrowing costs.

**Limits.** Ratings are licensed data. The app shows them as Missing rather than guessing, because no free feed provides them.

### Treasury auction and bid-to-cover

The US government sells its bills, notes and bonds at regular auctions. Bid-to-cover is the amount investors bid divided by the amount sold; the high yield is the highest yield accepted, which every winning bidder receives.

**Why it matters.** They show how keen investors are to lend to the US government. Weak demand can push up the yield the government pays, and with it borrowing costs across the world, because US Treasuries are the benchmark for most other bonds.

**How to read it.** A bid-to-cover of 2.5 means $2.50 was bid for every $1 sold; higher means more demand. Compare an auction with earlier auctions of the same term, not with other terms. Indirect bidders are mostly foreign central banks and investment funds bidding through dealers.

**Limits.** One auction can be weak for passing reasons (a holiday week, a big supply of other bonds). Only the United States has a free auction feed the app can read; other countries' auctions are not shown.

### Incidence (who really pays)

Who ends up bearing a tax, subsidy or price change, which is often not who pays it on paper. A tax on companies can fall on workers through lower pay or on buyers through higher prices.

**Why it matters.** Two measures that raise the same money can hit very different groups. The policy council's groups step asks who gains and who loses.

**How to read it.** Look at the share of the cost or gain falling on each group, and at poorer households in particular.

**Limits.** Incidence depends on how buyers and sellers respond, so estimates differ between studies.

## Trade, the currency and money from abroad

### Goods exports and imports by group

How the goods a country sells abroad, and the goods it buys, split between fuel, ores and metals, food and manufactured goods.

**Why it matters.** It shows which world prices move the country's income. A country whose exports are mostly fuel or metals gains when those prices rise and suffers when they fall; one that imports most of its fuel or food pays more when they rise.

**How to read it.** A large share in one raw-material group means the economy rises and falls with that price. A large manufactures share usually means steadier export earnings.

**Limits.** World Bank figures built from UN Comtrade, yearly and a year or more late. Goods only, not services such as tourism. The four groups do not add up to 100%: farm raw materials and goods not classified are left out.

### Net energy imports

How much of the energy a country uses comes from abroad: energy use minus energy produced at home, as a share of use. A negative figure means the country produces more than it uses and sells the rest.

**Why it matters.** Countries that import most of their energy are hit when oil and gas prices jump: the import bill rises, the currency weakens and inflation climbs. Net exporters gain from the same jump.

**How to read it.** Near 100% means almost all energy is imported. Near 0 means the country produces about what it uses. Below 0 means a net exporter; the app turns that into how many times its own use it produces.

**Limits.** From the World Bank's energy balance figures, which are yearly and for some countries stopped years ago. The app shows the year and says when it is old.

### Top export markets

The five countries that buy the largest share of a country's goods exports, from UN Comtrade.

**Why it matters.** A slowdown, a sanction or a trade war in a big buyer hits the seller's exports directly. A country selling a third of its goods to one market is exposed to that market's troubles.

**How to read it.** One buyer above about 25% is a large single dependency. The scenario screens use the same figures for China, Taiwan, Russia and the Gulf.

**Limits.** Yearly, one to two years late, and as reported by the exporting country. Goods sent through a hub such as the Netherlands or Hong Kong are counted for the hub, not the final buyer.

### Remittances received

Money sent home by people working abroad, as a share of GDP.

**Why it matters.** For many poorer countries it is one of the largest sources of foreign currency, larger than aid or foreign investment. It helps households pay for food, school and housing, and it supports the currency because the money is changed into local currency.

**How to read it.** Higher means the country leans more on its workers abroad. Above about 10% of GDP it is a main support of the economy. It tends to be steady, and often rises when the home country is in trouble.

**Limits.** Money sent outside banks and money transfer firms, such as cash carried home, is often not counted, so the true amount can be higher. It falls when the countries where the workers live slow down.

### Current account

The country's balance with the rest of the world: what it earns from exports, income from abroad and money sent home by workers, minus what it pays for imports and to foreign investors.

**Why it matters.** A deficit has to be paid for by borrowing from or selling assets to foreigners. A large deficit makes a country depend on foreign money continuing to arrive, which can stop suddenly.

**How to read it.** Positive (surplus): the country earns more than it spends abroad. Negative (deficit): it relies on money from abroad. A deficit above about 4 to 5% of GDP is often seen as a vulnerability.

### FX reserves (foreign exchange reserves)

Foreign currency and gold held by the central bank, mostly in dollars.

**Why it matters.** Reserves are the country's savings for a rainy day. They pay for imports and debt if foreign money stops arriving, and let the central bank steady the currency.

**How to read it.** "Months of imports" says how long reserves could pay for imports with no other income. Three months is the traditional minimum; more is safer.

**Limits.** Months of imports ignores debt falling due and money that could leave the country; the reserve adequacy panel looks at those too where data allow.

### External debt

Everything the country (government, banks and companies together) owes to lenders abroad.

**Why it matters.** Most external debt is in foreign currency, so a fall in the local currency makes it heavier, and it has to be repaid with export earnings or reserves.

**How to read it.** Shown as a share of GNI (gross national income, which is GDP plus net income from abroad). Higher is a heavier burden.

### Applied tariff (weighted and simple mean)

The average tax charged on imported goods, from the tariffs the country applies. The weighted mean counts each product by how much of it is imported; the simple mean counts every product line the same.

**Why it matters.** Tariffs raise prices for buyers and protect local producers. They change what a trade shock or a trade deal does to a country.

**How to read it.** Higher means more protection. The weighted mean is usually lower than the simple mean, because very high tariffs keep imports of those goods small, so they count for little in the weights. A big gap between the two means some goods are heavily protected.

**Limits.** Yearly, from the WITS/TRAINS database, so tariff changes made since the latest year shown are not included. It leaves out quotas, bans and other barriers that are not tariffs.

### Exchange rate (spot FX)

How many units of the local currency one US dollar buys today.

**Why it matters.** A weaker currency makes imports (fuel, food, machines) dearer, which pushes up inflation, and makes foreign-currency debt heavier. It also makes exports cheaper for foreign buyers.

**How to read it.** In the app it is local currency per US dollar, so a higher number means the local currency is weaker.

### Real exchange rate (real FX)

The exchange rate adjusted for differences in inflation between the country and its trading partners, averaged across those partners. It shows whether the country's goods are getting dearer or cheaper for foreigners.

**Why it matters.** A currency that is strong in real terms makes exports harder to sell and imports cheaper, which can widen the current account deficit. A weak one does the opposite.

**How to read it.** The app compares it with its own long-run average: well above average means strong (possibly overvalued), well below means weak (possibly undervalued).

**Limits.** From the BIS. Being far from average is not proof that a currency will move back; the related signal is labelled with its test result.

### Capital flows

Money moving into or out of the country to buy or sell shares, bonds, companies and loans.

**Why it matters.** Inflows can fund growth; sudden outflows can force the currency down and rates up. "Hot money" in bonds and shares can leave faster than direct investment in factories.

## Financial markets

### Herding and market sentiment

Herding is when many investors or households act the same way at the same time, often because others are doing it. Sentiment is the general mood: how confident or worried people are.

**Why it matters.** When nearly everyone has made the same bet, there are few buyers or sellers left on the other side, so a surprise can make prices move sharply as people rush to change course.

**How to read it.** The Behavioural Finance Agent describes herding with a few figures: how stretched speculators' currency futures bets are against the last three years, how sure prediction-market traders are about an event, and how far survey confidence is from its own normal range.

**Limits.** These are descriptions, not forecasts. Only the crowding-unwind rule for currency futures has its own pre-registered test; the other readings are labelled "Description, not a tested signal".

### Bond yield (10-year government yield)

The yearly return an investor gets from lending to the government for ten years at today's market price. It is the market interest rate on government debt.

**Why it matters.** It is what new borrowing costs the government, and it sets the floor for many loan and mortgage rates in the country. When investors worry about a country, they demand a higher yield.

**How to read it.** Higher means borrowing is dearer and, often, that investors see more risk or expect more inflation. Compare it with the country's own history and with similar countries.

**Limits.** A local-currency yield mixes three things: expected inflation, expected policy rates, and a premium for risk. A high yield is not by itself a sign of trouble in a high-inflation country.

### Yield curve and 2s10s slope

The line joining interest rates on government bonds of different lengths. The "2s10s" slope is the 10-year yield minus the 2-year yield.

**Why it matters.** Normally longer loans pay more, so the curve slopes up. When short rates rise above long rates (an "inverted" curve), it has often come before a slowdown, because markets expect rates to be cut later.

**How to read it.** Positive: normal. Near zero: flat. Negative: inverted.

### Basis point (bp, bps)

One hundredth of a percentage point. 100 basis points = 1 percentage point.

**Why it matters.** Spreads and small rate changes are quoted in basis points to avoid long decimals: "the spread rose 25 bps" means it rose by 0.25 percentage points.

### Carry (FX carry)

Borrowing in a currency with low interest rates and lending in one with high interest rates, to earn the difference.

**Why it matters.** Carry trades bring money into high-rate emerging markets, but they can unwind fast when fear rises, pushing those currencies down together.

**Limits.** The app tests a carry signal against its standard; its result (including that it does not survive the multiple-testing correction) is under Menu > Models & validation.

### Spread

The extra interest a borrower pays over a safer benchmark. For a country's dollar bonds, it is the yield above US Treasury bonds of similar length.

**Why it matters.** It is the price markets put on the risk of not being repaid. Spreads widen when investors worry and narrow when they relax.

**How to read it.** Higher means investors see more risk. Under about 200 basis points is typical of strong borrowers; above 1,000 usually means markets fear a default.

### CDS (credit default swap)

A contract that works like insurance against a government not paying its debts. Its price, in basis points a year, is what it costs to insure 10,000 units of debt for five years.

**Why it matters.** It is a direct market price of default risk.

**How to read it.** Higher means markets see more risk. The bands the app uses to describe market access: under 200 bps strong, 200 to 400 high-yield, 400 to 1,000 stressed, above 1,000 distressed.

**Limits.** CDS prices are licensed data. The app hides CDS unless you load your own file, and never uses estimates.

### Market access

Whether a government can sell new bonds to investors at a price it can bear.

**Why it matters.** A government that loses market access must cut spending, use reserves, or turn to the IMF or other official lenders.

### Execution window

The coming weeks in which a government could sell bonds, with the official dates (rate decisions, inflation releases) that might move the market.

**Why it matters.** Issuers usually avoid selling bonds right before a big announcement, when prices can swing.

### Positioning (CFTC)

How many bets on a currency rising versus falling are held by speculators on US futures exchanges, published weekly by the US Commodity Futures Trading Commission.

**Why it matters.** When almost everyone is on the same side ("crowded"), a surprise can make many people rush out at once, causing a sharp move the other way.

### Prediction markets (Kalshi, Polymarket)

Exchanges where people bet money on whether an event will happen, such as an election result or a rate decision. The price reads as the crowd's probability.

**Why it matters.** They give a quick, market-based reading of how likely an event is seen to be, and how that changes day to day.

**Limits.** Crowds can be wrong, thin markets can be moved by a few bets, and the odds are not a forecast by the app.

### Financial stress indices (STLFSI, NFCI, GSCPI)

Single numbers that combine many market prices to show how strained the financial system is: the St. Louis Fed Financial Stress Index (STLFSI), the Chicago Fed National Financial Conditions Index (NFCI), and the New York Fed Global Supply Chain Pressure Index (GSCPI).

**Why it matters.** Stress in US markets tends to spill over into emerging markets as investors pull back from risk.

**How to read it.** Zero is about average. Above zero means more stress or tighter conditions than usual; below zero means calmer than usual.

### Commodity prices

World prices of raw materials such as oil, gas, copper, wheat and gold, from the World Bank Pink Sheet.

**Why it matters.** For a country that exports a commodity, a higher price means more export income and tax revenue; for one that imports it, a higher price raises inflation and the import bill.

### Dollar funding stress

Trouble for banks and companies outside the United States in borrowing the US dollars they need to repay dollar debts or pay for trade.

**Why it matters.** Much of world trade and lending is in dollars. When dollars become scarce, borrowers sell other assets and currencies to get them, which pushes the dollar up and can turn a local problem into a crisis.

**How to read it.** Charts and tools shows two signs: US dollar loans and bonds owed by the country's non-banks (BIS global liquidity indicators), and dollars the Federal Reserve has lent to foreign central banks through swap lines (New York Fed). Heavy swap line use marks acute stress, as in late 2008 and March 2020.

**Limits.** Only a few central banks have a swap line with the Fed, so for most countries only the world total is shown. Market measures such as the cross-currency basis are not included because they need paid data.

## Politics, conflict and news

### Physical climate risk (ND-GAIN)

A score from the University of Notre Dame of how exposed a country is to the effects of climate change, such as floods, droughts and heat, and how ready it is to adapt.

**Why it matters.** Storms, droughts and floods damage farms, roads and homes, cut tax revenue and can force governments to borrow. Investors and rating agencies look at these risks more and more.

**How to read it.** The app does not show it yet: ND-GAIN states no licence for its scores, so the row reads Missing until ND-GAIN says in writing that the scores may be used.

**Limits.** Not read by the app; see above.

### Political stability (WGI)

The World Bank's Worldwide Governance Indicators score for how likely it is that the government is destabilised by unrest, violence or terrorism, ranked against all countries.

**Why it matters.** Instability can disrupt policy, scare off investors and make debt harder to repay.

**How to read it.** A percentile: 80th means more stable than 80% of countries. Higher is more stable.

**Limits.** Built from surveys and expert opinions, published yearly with a lag of about a year, so it moves slowly.

### News tone (GDELT)

The average mood of news articles about the country, scored by the GDELT project from the words used, across many news sites worldwide.

**Why it matters.** A sharp turn negative can be an early sign of unrest, a crisis or a policy shock, before it shows up in official figures.

**How to read it.** Below zero means the coverage is more negative than positive. Most countries sit a little below zero, so look at changes over time rather than the level.

**Limits.** It measures words, not facts, and is noisy. Big stories in a few outlets can move it.

### Armed conflict (UCDP)

Counts of organised violence and deaths from the Uppsala Conflict Data Program (UCDP) at Uppsala University, which records conflicts worldwide from news and other sources.

**Why it matters.** Conflict destroys output, drives people from their homes, strains budgets and scares off investment.

**Limits.** The app uses UCDP files you download, with the date they cover. "Candidate" data is preliminary and can change.

### Geopolitical risk index (GPR)

An index by economists Dario Caldara and Matteo Iacoviello that counts how often major newspapers write about wars, terrorism and military tensions.

**Why it matters.** Higher readings have tended to come with lower investment and more market stress.

**How to read it.** Higher means more press coverage of geopolitical threats than usual.

### Capital account openness (Chinn-Ito index)

An index by economists Menzie Chinn and Hiro Ito of how freely money can move in and out of a country under its laws, from 0 (closed) to 1 (open), built from the IMF's yearly report on exchange rules.

**Why it matters.** Capital controls decide whether foreign investors can take their money out and whether people and firms can borrow or invest abroad, which matters in a crisis.

**How to read it.** Higher means fewer legal limits. It measures the rules on paper, not how much money actually moves.

### Exchange rate regime

How a country runs its currency: tied to another currency (a peg), moved in small planned steps (a crawl), steered by the central bank (managed floating), left to the market (free float), or collapsing in high inflation (freely falling).

**Why it matters.** The regime decides what policy can do. With a peg, interest rates must follow the anchor country and reserves defend the rate; with a float, the currency absorbs shocks and the central bank can set rates for the home economy.

**How to read it.** Ilzetzki, Reinhart and Rogoff classify what the currency did in fact, month by month, using market and parallel rates. Charts and tools shows their coarse code (1 peg to 6) and fine code (1 to 15) from the workbook you save in data/local/irr/.

**Limits.** The classification is published with a lag and revised. It describes behaviour, not the law, so it can differ from what the central bank announces.

### Sanctions

Restrictions a government (such as the US, EU or UK) or the UN places on dealing with named countries, companies or people.

**Why it matters.** Sanctions can cut a country off from markets, trade and payments, and dealing with a listed party can be illegal.

**Limits.** The app reads the official lists you download; it does not decide whether a particular deal is allowed.

### Parametric insurance (trigger and exit)

Insurance that pays when a measured index crosses a set level, such as season rainfall below 300 mm or a world rice price above $600 a tonne, instead of after a loss adjuster assesses the damage. Payment starts at the trigger and rises to the full cover at the exit.

**Why it matters.** Money arrives in weeks, not months, because nobody has to visit farms or count damage. African Risk Capacity, the Caribbean CCRIF and many farm schemes use it so governments and families can act before a drought or storm turns into a crisis.

**How to read it.** A trigger closer to normal pays more often but costs more. The gap between trigger and exit sets how fast the payout grows. Check how often the design would have paid in the past and whether the years it paid were the bad years people remember.

**Limits.** The index is not the loss: a farm can suffer while the index stays above the trigger, or be fine while it pays (basis risk). A rain gauge or grid cell far from the farm makes this worse.

### Burn cost (burn analysis)

The average yearly payout a cover would have made if it had existed in every past year, as a % of the amount insured. Burn analysis replays the cover's terms over the historical record to find it.

**Why it matters.** It is the starting point for the price of an index cover: the money the cover is expected to pay out each year, before the insurer adds a loading for its costs, its capital and the uncertainty.

**How to read it.** A burn cost of 4% means the cover paid out on average 4 of every 100 insured each year. Look at the spread too: a cover that pays 40% once in ten years has the same burn cost as one that pays 4% every year, but it is far riskier to carry.

**Limits.** It assumes the future looks like the past. A warming climate or a shift in prices makes old years a poor guide, so compare the recent years with the whole record. Short records give unstable figures.

### Insurance loading (rate on line)

The amount an insurer adds to the expected payout (the burn cost) to set a price. It pays for running costs, the capital held against a bad year and the uncertainty in the estimate. The price as a % of the cover is called the rate on line.

**Why it matters.** Two covers with the same expected payout can need very different prices. One that pays a little most years is cheap to carry; one that pays everything once in twenty years needs much more capital, so it carries a larger loading.

**How to read it.** A loading of 30% of the expected payout turns a burn cost of 4% into a price of 5.2% of the cover. With the standard-deviation rule, k = 0.5 adds half the spread of the yearly payouts. The multiple, price over burn cost, shows how much of the price is loading.

**Limits.** The app's fair price comes from the record alone. Real quotes also depend on reinsurance prices, taxes, brokerage and the insurer's own models, and can be well above it for rare, large losses.

### Return period (1 year in N)

How often, on average, a level is reached or passed: a 1-in-20-year drought is one that dry or drier happens in about 5% of years. It is a probability, not a schedule.

**Why it matters.** Insurers, engineers and disaster planners size covers, dams and reserves by return period. A trigger passed 1 year in 5 pays often and costs more; one passed 1 year in 50 is cheap but rarely helps.

**How to read it.** A 1-in-20 level can come two years running, or not for 60 years. Over 30 years, a 1-in-20 event has about a 79% chance of happening at least once.

**Limits.** From a record of n years, return periods much longer than n are guesses from a fitted curve. A changing climate shortens or lengthens them over time.

### Extreme value fit (GEV, L-moments)

A curve fitted to the yearly or seasonal values that describes how often very high or very low values happen, including ones rarer than any in the record. The generalised extreme value (GEV) distribution is the standard family; L-moments are a fitting method that is not thrown much by one wild year.

**Why it matters.** A short record holds few bad years, so the record alone cannot say how bad a 1-in-100 season is. The fitted curve gives an estimate, which insurers and hydrologists use for rare events.

**How to read it.** Read the fitted level with its range: a wide range means the record cannot pin it down. Check that about the expected number of past seasons pass the fitted 1-in-10 level; a large gap means a poor fit.

**Limits.** Beyond the length of the record it is extrapolation. It assumes every past season comes from the same curve, which a trend in the climate or a market breaks.

### Basis risk

The gap between what an index cover pays and the loss it is meant to cover. A farm can lose its crop while the index stays above the trigger (a missed bad year), or the cover can pay in a year when the farm did fine.

**Why it matters.** A missed bad year is the worst outcome for the insured: they paid for cover and got nothing when they needed it. It is the main reason people distrust index insurance, so schemes check it before they sell.

**How to read it.** Look at how many bad years the cover paid in and how many it missed. A rank correlation near 1 between the index and the loss measure means the cover tracks the loss well; near 0, it barely does.

**Limits.** In the app the loss is stood in for by a second measure of the same weather (capital against whole country), so it shows only part of basis risk. Real losses also depend on crops, timing, prices and local conditions.

### Frequency-severity model

A way to model yearly losses by splitting them into two parts: how many damaging events happen in a year (frequency) and how large each one is (severity). Insurers use it for storms, floods and other events that come one at a time.

**Why it matters.** Splitting the loss lets each part be fitted on its own data, and then many years can be simulated to show how bad a rare year can get, which a short record of real years cannot show.

**How to read it.** Frequency says how often; severity says how much per event. A negative binomial count means bad years cluster. The simulated loss passed 1 year in 100 is the figure a disaster fund or insurance layer would be sized against.

**Limits.** Only as good as the record behind it: EM-DAT has no damage figure for many events, and a curve fitted on about 25 years says little about a 1 in 100 year. It assumes the past is like the future, with no change in climate or in what is exposed.

### Average annual loss

The average yearly cost of disasters over many years, counting the quiet years as zero. Often shortened to AAL.

**Why it matters.** It is the cost a country carries every year on average, whether or not a disaster strikes, and the starting point for budgeting a disaster fund or pricing insurance.

**How to read it.** Compare it with GDP or with the budget for disasters. A loss passed 1 year in 100 many times larger than the average means most of the risk sits in rare, very bad years.

**Limits.** A long-run average: a given year is usually much lower or much higher. In the app it counts only damage EM-DAT reports, so it is understated.

### Tropical cyclone

A rotating storm that forms over warm tropical seas, with its strongest winds around a calm centre (the eye). It is called a hurricane in the Atlantic and East Pacific, a typhoon in the West Pacific and a cyclone in the Indian Ocean and South Pacific.

**Why it matters.** Tropical cyclones bring wind, storm surge and floods at once, and can destroy a year of crops, homes and roads in a day. Small islands in their path can lose a large share of GDP to one storm, which is why disaster insurance pools such as those in the Caribbean and the Pacific pay out on storm tracks.

**How to read it.** Count how many storms pass near the country and how strong they are there. The share of seasons with a hurricane-strength storm says how often a bad year comes; the strongest storms show how bad it can get.

**Limits.** A track is the path of the centre: large storms spread damaging wind and rain hundreds of kilometres wider, small ones less. How much damage a storm does depends on what is in its path and how well it is built.

### Saffir-Simpson scale

A scale of hurricane strength by the highest sustained wind averaged over 1 minute: category 1 from 64 knots (119 km/h), 2 from 83, 3 from 96, 4 from 113 and 5 from 137 knots (252 km/h). Below 64 knots a storm is a tropical storm (from 34 knots).

**Why it matters.** Damage rises much faster than wind speed, so each step up the scale means far more destruction. Category 3 and above are called major hurricanes; they cause most hurricane losses.

**How to read it.** Category 1 and 2 damage roofs, trees and power lines; category 3 and above destroy weaker buildings and can leave areas without power and water for weeks.

**Limits.** The scale uses wind only: storm surge and rainfall flooding, often the deadliest part, are not in it. Some regional centres measure wind over 10 minutes, which reads lower than the 1-minute figure.

## Behavioural economics

### Present bias

The habit of giving much more weight to what happens now than to what happens later, even when the later payoff is larger. People plan to save, diet or apply for something "next month", then put it off again when next month comes.

**Why it matters.** Policies that ask people to act now for a gain later (saving for retirement, signing up for a benefit, paying a tax early) reach fewer people than a simple cost-and-benefit sum would suggest.

**How to read it.** In a policy review, an option is flagged for present bias when it relies on people paying a cost now for a gain later. The flag names published studies, such as Laibson (1997) and Thaler and Benartzi (2004), that describe the habit and ways around it.

**Limits.** How strong the habit is differs between people, places and choices. The app holds no built-in size for it; a size appears only if you enter one with its source.

### Defaults

What happens when a person does nothing: the pension plan they are put in, the box already ticked, the tariff they stay on. Many people stay with the default, even when switching is easy.

**Why it matters.** Changing the default can change what most people end up with, at little cost. Automatic enrolment in workplace pensions is the best-known case.

**How to read it.** In a policy review, an option is flagged for defaults when it depends on people opting in or opting out. The flag points to studies such as Madrian and Shea (2001) on automatic enrolment.

**Limits.** People who stay with a default have not chosen it, and a default that suits most people can suit some badly. Results from one country or scheme may not carry over to another.

### Framing

The way the same choice is described changes what people pick. "Saves 200 jobs out of 600" and "400 of 600 jobs are lost" describe one outcome, yet people react to them differently.

**Why it matters.** How a reform is announced (a cut or a reform, a subsidy removed or a cash transfer added) can change how much support it gets and how people respond to it.

**How to read it.** In a policy review, an option is flagged for framing when its success depends on how the public hears it, such as a subsidy reform or a new tax. The flag points to Tversky and Kahneman (1981).

**Limits.** Framing changes how people react to a choice, not the facts of it. A different description does not make a costly policy cheaper.

### Anchoring

When people guess a number, they lean towards the first number they saw, even when it has nothing to do with the question. Past prices, an announced target or last year's pay rise can all act as anchors.

**Why it matters.** Inflation targets, wage guidelines and announced prices can work partly as anchors for what households and firms expect. If people trust the anchor, they set prices and wages near it.

**How to read it.** In a policy review, an option is flagged for anchoring and expectations when it depends on people believing an announced target or path. The flag points to Tversky and Kahneman (1974) and to studies of how firms form inflation expectations, such as Coibion, Gorodnichenko and Kumar (2018).

**Limits.** An anchor works only while it is believed. After a long run of missed targets, people may anchor on recent inflation instead.

### Loss aversion

A loss feels worse than a gain of the same size feels good. Losing something people already have hurts more than not getting the same thing in the first place.

**Why it matters.** Removing a benefit, a subsidy or a tax break tends to meet much stronger resistance than never having given it. This shapes which reforms survive and how they should be phased in.

**How to read it.** In a policy review, an option is flagged for loss aversion when it takes away something people already receive. The flag points to Kahneman and Tversky (1979).

**Limits.** Loss aversion explains resistance; it does not say a reform is wrong. How strong it is varies, and the app shows no built-in size for it.

## How the app tests and labels things

### Export concentration (Herfindahl index)

A single number for how much a country's goods exports rely on a few products. The app works it out from UN Comtrade: the share of each of the 97 product chapters in exports is squared and the squares are added up.

**Why it matters.** A country that sells mostly one thing, such as crude oil or copper, has its income swing with that one price. Spreading exports over many products makes earnings steadier.

**How to read it.** From near 0 (spread over many products) to 1 (only one product chapter). Below about 0.1 is spread out; above about 0.4 is highly concentrated. The app also says how many equal-sized product groups would give the same number.

**Limits.** The app's own calculation, not an official figure. It uses broad product chapters, so a country selling many kinds of machinery counts as spread out even if one buyer takes most of it. Only worked out when the chapters cover at least 90% of exports.

### Percentage point (pt, pts)

The plain difference between two percentages. Going from 4% to 6% is a rise of 2 percentage points (and a 50% rise in relative terms).

**Why it matters.** The app writes "pts" for differences so they are not confused with percentage changes.

### Missing

No live feed, official series or file of yours provided this figure, so the app shows nothing rather than a guess.

**Why it matters.** A made-up or sample number can look just as convincing as a real one. Showing "Missing" with the reason keeps every figure on screen traceable to a real source.

**How to read it.** Hover or tap a Missing figure to see why it is missing and what would fill it.

### "model" figure

A number the app calculated from other live figures (for example the real policy rate, which is the policy rate minus inflation), rather than one read directly from a source.

**Why it matters.** It tells you the figure is only as good as its inputs and the formula, which is named next to it.

### Source label

The small line under each figure that names where it came from (IMF, World Bank, BIS, a central bank, your file) and, where known, the date.

**Why it matters.** It lets you check any number against the original.

### Real-time data and publication lags

Using only the figures that had actually been published on a given past date. Official figures come out weeks or months after the period they describe, and are often revised later.

**Why it matters.** Testing a signal with today's revised figures, or with figures that were not yet published at the time, makes it look better than it could really have been. The app applies the delay before a figure could be used.

**Limits.** Figures as first published come from ALFRED for the United States (with your FRED key), the ECB real-time database for the euro area (GDP, HICP inflation, unemployment; revisions as far back as the ECB recorded them) and the ONS revision triangle for UK GDP (since 1992, each publication dated the last day of its month because the file gives only the month). Other countries have only the IMF forecast editions.

### Backtest

Checking how a rule or signal would have done in the past, using the data that was available at the time.

**Why it matters.** It is the first test of whether a signal has any value. A signal that did not work in the past is unlikely to work in future.

**Limits.** Passing a backtest does not guarantee future results. Testing many ideas and keeping the best ones produces false winners, which is why the app pre-registers tests and corrects for multiple testing.

### Pre-registration

Writing down a test's rules, data, and pass mark before running it, and recording a fingerprint (hash) of that plan so it cannot be changed afterwards without it showing.

**Why it matters.** It stops the rules being adjusted after seeing the results until something "works".

### Precedent finder

A list of other countries whose figures in some past year looked like this country's figures now, on the ones you pick (such as government debt, inflation, reserves and the current account), with what happened to their figures in the three years after.

**Why it matters.** Seeing how similar situations played out elsewhere gives a sense of the range of outcomes: some countries grew out of high debt, others slid into a crisis. It helps frame what an option might face.

**How to read it.** The closest countries come first; a distance near 0 means the figures were almost the same, about 1 means one standard deviation apart on average. The last row gives the median of what followed. In Policy review, it sits after Diagnose and is worked out on request from the saved yearly figures.

**Limits.** It describes what happened, not what will happen here, and it has not been tested as a signal. Countries differ in many ways the chosen figures leave out. IMF programme data and crisis dates read Missing until their terms are confirmed.

### Naive benchmark

The simplest possible forecast to beat, such as "next year will be the same as this year".

**Why it matters.** A model is only useful if it does better than this. Many sophisticated forecasts do not.

### p-value

The chance of seeing a result at least this good by pure luck if the signal actually had no value.

**Why it matters.** A small p-value (the app's usual pass mark is 0.05, a 5% chance) suggests the result is not just luck.

**Limits.** If you test 20 ideas, one will usually pass at 0.05 by luck alone. That is why the app also applies the Holm correction.

### Holm correction (multiple testing)

A standard way to raise the bar when many tests are run at once, so that lucky passes are weeded out. The smallest p-value must clear a stricter mark, the next a slightly less strict one, and so on.

**Why it matters.** Without it, running many tests guarantees some false passes. The track record shows which passes survive it across every test on record.

### Pre-registered test

A test whose rule, data, pass mark and costs were written down and hashed (given a SHA-256 fingerprint) before it was run. The hash shows the rule was not changed after the result was seen.

**Why it matters.** It stops a rule being re-tuned until it passes. A changed rule is a new version and counts as a new test.

**Limits.** Most of the app's tests were written down on the same day they ran, on data that was already public. For those, the hash shows the rule did not change after the run, not that it was fixed before anyone looked at the data, so the track record calls them specified and hashed before the run. Only a test written down before its data exist rules out both. The track record shows the registration and run dates side by side.

### Bootstrap

Re-running a calculation thousands of times on random re-samples of the data to see how much the answer could vary by chance.

**Why it matters.** It gives a realistic range for a result when the usual textbook formulas do not apply.

### RMSE and relative RMSE

Root mean squared error: the typical size of a forecast's miss. Relative RMSE divides a model's RMSE by the naive benchmark's.

**Why it matters.** It is how forecasts are scored.

**How to read it.** Relative RMSE below 1 means the model missed by less than the naive forecast; above 1 means it did worse.

### Credit-to-GDP gap

How far lending to households and companies, as a share of GDP, sits above or below its long-run trend. Published by the BIS.

**Why it matters.** Credit growing much faster than the economy has often come before banking crises. Bank regulators use the gap to decide whether banks should hold extra capital.

**How to read it.** Above zero: credit is running ahead of its trend. International bank rules (Basel III) start to consider extra capital for banks above about 2 points and call for the full extra buffer at about 10 points. Below zero: credit is weak relative to trend.

### z-score (standard deviations from average)

How unusual a value is compared with its own history, measured in standard deviations (the typical distance from the average).

**Why it matters.** It puts very different figures on one scale, so a jump in a yield and a jump in news tone can be compared by how rare each is.

**How to read it.** Zero is average. Plus or minus 1 is common; beyond plus or minus 2 is unusual and happens only about 5% of the time.

### Test labels and evidence grades

Labels on each model and signal saying how far it has been tested. Not validated: never tested against a pre-registered standard. Backtest passed or failed: the result of its one pre-registered test on past data. Too few cases to test: not enough history to tell. A test that passed also gets a grade. Validated: it still holds after the correction for testing many rules, or a long enough live record has confirmed it. Provisional pass: it passed on its own but not after that correction. Under review: since the test, its live calls are doing worse than chance would suggest. Withdrawn: its live calls have done clearly worse, so it is no longer relied on until a new version passes. Review due: its test last ran more than a year ago.

**Why it matters.** They tell you how much weight a reading can bear. A recorded verdict is never changed after the fact. "Validated" is a research label with this defined meaning, not an independent or regulatory sign-off.

### Council of agents

A set of specialist AI agents, each covering one area (for example the central bank, the budget, politics), that read the live figures for a country and write findings. A synthesis agent then writes the answer, and may quote only figures the agents had.

**Why it matters.** Splitting the work keeps each answer tied to named figures and sources, and makes it clear which agent said what.

**Limits.** Answers are written by an AI model and are labelled so. They are interpretation of the figures shown, not advice, and the app checks that every number they quote appears in the source figures.

### Synthetic control

A way to judge what a change did in one country: a "twin" is built from other countries, each given a weight, so that the mix moved like the country in the years before the change. After the change, the gap between the country and its twin is the estimate.

**Why it matters.** A country cannot be watched both with and without a change. The twin stands in for the path it would likely have taken, so the effect is not just read off a before-and-after comparison that mixes in everything else that happened.

**How to read it.** A gap that opens after the change and stays, with a small placebo p-value (0.10 or less), means few countries that made no change moved that differently from their own twins. A twin that missed the years before badly is not shown.

**Limits.** Yearly figures only. It describes one country against a constructed comparison; it does not prove the same change would work elsewhere. Changes that spread to neighbours, or other changes at the same time, bias it.

### Present value

What a stream of future gains or costs is worth today, after each year is shrunk by the discount rate. Net present value is the present value of the gains minus the present value of the costs.

**Why it matters.** A measure that costs money now and pays back over many years can only be compared with one that pays back quickly once both are put in today's money. The policy council's cost-benefit step uses it.

**How to read it.** Above zero: the measure gains more than it costs at that discount rate. The flip rate shown beside it is the discount rate at which the answer changes sign.

**Limits.** It is only as good as the yearly figures typed in, and it leaves out effects nobody wrote down.

### Discount rate

The yearly rate used to shrink future amounts to today's money. At 5%, 105 next year is worth 100 today.

**Why it matters.** A higher rate counts the future for less, which favours measures that pay back quickly. Many governments publish an official rate for public projects.

**How to read it.** Try more than one rate. If the answer changes between plausible rates, the case depends on how much weight you give the future.

### Second-order effect

A knock-on result of a measure: not what it does directly, but what happens when people and markets respond. A fuel subsidy lowers prices (first order), then raises fuel use and the budget cost (second order).

**Why it matters.** Many policies fail through effects nobody planned for. The policy council's chain step writes them out in order.

**How to read it.** Read each link and ask how sure it is. A long chain of uncertain links is weak support.
