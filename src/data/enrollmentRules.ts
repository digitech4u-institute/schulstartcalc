digitech4u-institute
schulstartcalc
Repository navigation
Code
Issues
Pull requests
Agents
Actions
Projects
Wiki
Security and quality
Insights
Settings
Files

t
T
.vscode
public
src
components
data
adSense.ts
enrollmentDatesBySchoolYear.ts
enrollmentRules.ts
stateFactSheet.ts
states.ts
layouts
pages
.gitignore
README.md
astro.config.mjs
package-lock.json
package.json
tsconfig.json
schulstartcalc/src/data
/

in
fix/hamburg-stichtag

Edit

Preview
Indent mode

Indent size

Line wrap mode

Editing enrollmentRules.ts file contents
100
101
102
103
104
105
106
107
108
109
110
111
112
113
114
115
116
117
118
119
120
121
122
123
124
125
126
127
128
129
130
131
132
133
134
135
136
137
138
139
140
141
142
143
144
145
146
147
148
149
150
151
152
153
154
155
156
157
158
159
160
161
162
163
164
165
166
167
168
169
170
171
172
173
174
175
176
177
178
179
180
181
182
183
184
185
186
187
188
import type { StateSlug } from "./states";
    legalNote:
      "Stand Mai 2026: Brandenburg plant eine Verlegung des Stichtags auf den 30. Juni. Bis zur gesetzlichen Umsetzung gilt der 30. September.",
    ruleVersion: "2026-05",
  },

  bremen: {
    stateSlug: "bremen",
    cutoff: "06-30",
    cutoffLabel: "30. Juni",
    type: "karenzzeit",
    regularStatusLabel: "Regulär schulpflichtig",
    specialRuleLabel: "Karenzzeitkind / vorzeitige Einschulung auf Antrag",
    specialWindow: {
      from: "07-01",
      to: "09-30",
      label: "Karenzzeit",
    },
    allowsEarlyEnrollment: true,
    allowsDeferral: true,
    legalNote:
      "Kinder im Zeitraum nach dem 30. Juni können in Bremen je nach Geburtsdatum als Karenzzeitkind oder auf Antrag eingeordnet werden.",
    ruleVersion: "2026-05",
  },

  hamburg: {
    stateSlug: "hamburg",
    cutoff: "07-01",
    cutoffLabel: "1. Juli",
    type: "optional",
    regularStatusLabel: "Regulär schulpflichtig",
    specialRuleLabel: "Vorzeitige Einschulung auf Antrag möglich",
    allowsEarlyEnrollment: true,
    allowsDeferral: true,
    legalNote:
      "In Hamburg werden Kinder am 1. August schulpflichtig, wenn sie bis einschließlich 1. Juli desselben Jahres sechs Jahre alt werden. Jüngere Kinder können auf Antrag vorzeitig eingeschult werden.",
    ruleVersion: "2026-12",
  },

  hessen: {
    stateSlug: "hessen",
    cutoff: "06-30",
    cutoffLabel: "30. Juni",
    type: "optional",
    regularStatusLabel: "Regulär schulpflichtig",
    specialRuleLabel: "Kann-Kind auf Antrag",
    allowsEarlyEnrollment: true,
    allowsDeferral: true,
    legalNote:
      "Kinder nach dem Stichtag können auf Antrag der Eltern vorzeitig eingeschult werden.",
    ruleVersion: "2026-05",
  },

  "mecklenburg-vorpommern": {
    stateSlug: "mecklenburg-vorpommern",
    cutoff: "06-30",
    cutoffLabel: "30. Juni",
    type: "optional",
    regularStatusLabel: "Regulär schulpflichtig",
    specialRuleLabel: "Kann-Kind auf Antrag",
    allowsEarlyEnrollment: true,
    allowsDeferral: true,
    legalNote:
      "Kinder, die bis zum 30. Juni eines Jahres sechs Jahre alt werden, werden mit dem 1. August desselben Jahres schulpflichtig. Jüngere Kinder können auf Antrag aufgenommen werden, wenn sie körperlich, geistig und verhaltensmäßig hinreichend entwickelt sind.",
    ruleVersion: "2026-08",
  },

  niedersachsen: {
    stateSlug: "niedersachsen",
    cutoff: "09-30",
    cutoffLabel: "30. September",
    type: "flexible_window",
    regularStatusLabel: "Regulär schulpflichtig",
    specialRuleLabel: "Flexibler Einschulungszeitraum",
    specialWindow: {
      from: "07-01",
      to: "09-30",
      label: "Flexibler Einschulungszeitraum",
    },
    allowsEarlyEnrollment: true,
    allowsDeferral: true,
    legalNote:
      "Kinder, die zwischen dem 1. Juli und dem 30. September sechs Jahre alt werden, können den Schulbesuch um ein Jahr hinausschieben. Der 1.-Oktober-Sonderfall ist rechtlich gesondert zu beachten.",
    ruleVersion: "2026-05",
  },

  "nordrhein-westfalen": {
    stateSlug: "nordrhein-westfalen",
    cutoff: "09-30",
    cutoffLabel: "30. September",
Use Control + Shift + m to toggle the tab key moving focus. Alternatively, use esc then tab to move to the next interactive element on the page.
