<!-- Custom Isometric Enterprise IT Illustration matching the ColabNow Hero design -->
<div class="animate-float-slow relative mx-auto w-full max-w-[480px] select-none">
	<svg
		viewBox="0 0 520 420"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		class="h-auto w-full drop-shadow-sm"
		role="img"
		aria-label="Enterprise IT Isometric Architecture Illustration"
	>
		<defs>
			<linearGradient id="platformGrad" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stop-color="#ffffff" />
				<stop offset="100%" stop-color="#e6f7fc" />
			</linearGradient>
			<linearGradient id="cyanTower" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#22b8dc" />
				<stop offset="100%" stop-color="#0e86a8" />
			</linearGradient>
			<linearGradient id="cyanSide" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#15a3c7" />
				<stop offset="100%" stop-color="#0b6f8c" />
			</linearGradient>
			<linearGradient id="softGlow" x1="0.5" y1="0" x2="0.5" y2="1">
				<stop offset="0%" stop-color="#cff1fa" stop-opacity="0.7" />
				<stop offset="100%" stop-color="#cff1fa" stop-opacity="0" />
			</linearGradient>
		</defs>

		<!-- Ambient radial glow -->
		<ellipse cx="260" cy="230" rx="220" ry="150" fill="url(#softGlow)" />

		<!-- Connection dashed isometric lines -->
		<path
			d="M145 165 L220 205 M325 135 L270 185 M140 285 L225 240 M375 245 L300 215 M320 315 L265 265"
			stroke="#93d9ec"
			stroke-width="2"
			stroke-dasharray="5 5"
			stroke-linecap="round"
		/>

		<!-- Cloud badge top left -->
		<g transform="translate(105, 32)">
			<path
				d="M24 34 H56 C63 34 68 29 68 22 C68 16 63 11 57 11 C55 5 49 1 42 1 C33 1 26 7 25 15 C19 16 15 21 15 26 C15 31 19 34 24 34 Z"
				fill="#38bdf8"
				opacity="0.85"
			/>
			<path
				d="M20 38 H52 C59 38 64 33 64 26 C64 20 59 15 53 15 C51 9 45 5 38 5 C29 5 22 11 21 19 C15 20 11 25 11 30 C11 35 15 38 20 38 Z"
				fill="#15a3c7"
			/>
		</g>

		<!-- Shield with checkmark top center -->
		<g transform="translate(238, 36)">
			<path
				d="M28 4 L52 13 V31 C52 46 41 58 28 63 C15 58 4 46 4 31 V13 L28 4 Z"
				fill="#ffffff"
				stroke="#bae6fd"
				stroke-width="2"
			/>
			<path
				d="M28 10 L46 17 V31 C46 42 38 51 28 55 C18 51 10 42 10 31 V17 L28 10 Z"
				fill="#7dd3fc"
				opacity="0.45"
			/>
			<path
				d="M20 32 L26 38 L37 25"
				stroke="#0e86a8"
				stroke-width="3.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</g>

		<!-- Top-right Server Rack Tile -->
		<g transform="translate(330, 52)">
			<polygon points="48,14 96,38 48,62 0,38" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="0,38 48,62 48,70 0,46" fill="#d9f1f9" />
			<polygon points="48,62 96,38 96,46 48,70" fill="#bae6fd" />
			<!-- Server block -->
			<polygon points="48,0 78,15 48,30 18,15" fill="#38bdf8" />
			<polygon points="18,15 48,30 48,50 18,35" fill="#15a3c7" />
			<polygon points="48,30 78,15 78,35 48,50" fill="#0e86a8" />
			<line x1="25" y1="24" x2="41" y2="32" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" />
			<line x1="25" y1="31" x2="41" y2="39" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" />
		</g>

		<!-- Left Monitor Dashboard Tile -->
		<g transform="translate(36, 95)">
			<polygon points="62,56 124,87 62,118 0,87" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="0,87 62,118 62,126 0,95" fill="#d9f1f9" />
			<polygon points="62,118 124,87 124,95 62,126" fill="#bae6fd" />
			<!-- Monitor frame -->
			<polygon points="24,18 96,-14 96,52 24,84" fill="#0f172a" stroke="#15a3c7" stroke-width="2.5" />
			<polygon points="30,24 90,-4 90,46 30,74" fill="#f8fafc" />
			<!-- Mini Pie Chart + Bars on screen -->
			<circle cx="48" cy="42" r="11" fill="#e0f5fa" stroke="#15a3c7" stroke-width="2.5" />
			<path d="M48 42 L48 31 A11 11 0 0 1 58 45 Z" fill="#15a3c7" />
			<rect x="65" y="26" width="18" height="4" rx="2" fill="#38bdf8" />
			<rect x="65" y="34" width="14" height="4" rx="2" fill="#bae6fd" />
			<rect x="65" y="42" width="16" height="4" rx="2" fill="#15a3c7" />
		</g>

		<!-- Center Main Server Cluster Platform -->
		<g transform="translate(166, 130)">
			<polygon points="94,55 188,102 94,149 0,102" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="2" />
			<polygon points="0,102 94,149 94,160 0,113" fill="#d9f1f9" />
			<polygon points="94,149 188,102 188,113 94,160" fill="#bae6fd" />

			<!-- Server Tower 1 (Left) -->
			<g transform="translate(32, 30)">
				<polygon points="24,0 48,12 24,24 0,12" fill="#67e8f9" />
				<polygon points="0,12 24,24 24,80 0,68" fill="url(#cyanTower)" />
				<polygon points="24,24 48,12 48,68 24,80" fill="url(#cyanSide)" />
				<circle cx="8" cy="28" r="2" fill="#ffffff" />
				<circle cx="8" cy="40" r="2" fill="#a5f3fc" />
				<circle cx="8" cy="52" r="2" fill="#ffffff" />
			</g>

			<!-- Server Tower 2 (Middle Tall) -->
			<g transform="translate(72, 12)">
				<polygon points="26,0 52,13 26,26 0,13" fill="#7dd3fc" />
				<polygon points="0,13 26,26 26,96 0,83" fill="url(#cyanTower)" />
				<polygon points="26,26 52,13 52,83 26,96" fill="url(#cyanSide)" />
				<line x1="7" y1="30" x2="19" y2="36" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" />
				<line x1="7" y1="42" x2="19" y2="48" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" />
				<line x1="7" y1="54" x2="19" y2="60" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" />
				<circle cx="38" cy="36" r="2.5" fill="#a7f3d0" />
			</g>

			<!-- Server Tower 3 (Right) -->
			<g transform="translate(114, 34)">
				<polygon points="22,0 44,11 22,22 0,11" fill="#67e8f9" />
				<polygon points="0,11 22,22 22,74 0,63" fill="url(#cyanTower)" />
				<polygon points="22,22 44,11 44,63 22,74" fill="url(#cyanSide)" />
				<circle cx="7" cy="26" r="2" fill="#ffffff" />
				<circle cx="7" cy="38" r="2" fill="#a5f3fc" />
			</g>
		</g>

		<!-- Bottom-left Database Cylinder Tile -->
		<g transform="translate(70, 265)">
			<polygon points="48,20 96,44 48,68 0,44" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="0,44 48,68 48,76 0,52" fill="#d9f1f9" />
			<polygon points="48,68 96,44 96,52 48,76" fill="#bae6fd" />
			<!-- Cylinder -->
			<path d="M26 14 V38 C26 44 36 49 48 49 C60 49 70 44 70 38 V14 Z" fill="#15a3c7" />
			<ellipse cx="48" cy="14" rx="22" ry="10" fill="#38bdf8" />
			<path d="M26 26 C26 32 36 37 48 37 C60 37 70 32 70 26" stroke="#bae6fd" stroke-width="1.5" fill="none" />
		</g>

		<!-- Bottom-center Security Cube / Chip Tile -->
		<g transform="translate(202, 305)">
			<polygon points="46,16 92,39 46,62 0,39" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="46,2 72,15 46,28 20,15" fill="#10b981" opacity="0.2" />
			<polygon points="46,6 70,18 46,30 22,18" fill="#ffffff" stroke="#15a3c7" stroke-width="2" />
			<polygon points="22,18 46,30 46,42 22,30" fill="#15a3c7" />
			<polygon points="46,30 70,18 70,30 46,42" fill="#0e86a8" />
		</g>

		<!-- Right Laptop Tile -->
		<g transform="translate(362, 190)">
			<polygon points="54,28 108,55 54,82 0,55" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="0,55 54,82 54,90 0,63" fill="#d9f1f9" />
			<polygon points="54,82 108,55 108,63 54,90" fill="#bae6fd" />
			<!-- Laptop screen -->
			<polygon points="28,16 74,-6 74,32 28,54" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
			<polygon points="32,20 70,2 70,28 32,46" fill="#e0f5fa" />
			<!-- Laptop base -->
			<polygon points="28,54 74,32 94,42 48,64" fill="#cbd5e1" />
		</g>

		<!-- Bottom-right Workflow Nodes Tile -->
		<g transform="translate(310, 290)">
			<polygon points="82,0 164,41 82,82 0,41" fill="url(#platformGrad)" stroke="#bae6fd" stroke-width="1.5" />
			<polygon points="0,41 82,82 82,90 0,49" fill="#d9f1f9" />
			<polygon points="82,82 164,41 164,49 82,90" fill="#bae6fd" />
			<!-- Workflow diagram inside -->
			<rect x="44" y="34" width="22" height="14" rx="3" fill="#bae6fd" stroke="#15a3c7" stroke-width="1.5" />
			<rect x="82" y="20" width="22" height="14" rx="3" fill="#ffffff" stroke="#15a3c7" stroke-width="1.5" />
			<rect x="82" y="48" width="22" height="14" rx="3" fill="#ffffff" stroke="#15a3c7" stroke-width="1.5" />
			<circle cx="126" cy="41" r="9" fill="#10b981" opacity="0.2" />
			<circle cx="126" cy="41" r="6" fill="#10b981" />
			<path d="M66 41 H75 V27 H82 M75 41 V55 H82 M104 27 H113 V41 H117 M104 55 H113 V41" stroke="#15a3c7" stroke-width="1.5" />
		</g>
	</svg>
</div>
