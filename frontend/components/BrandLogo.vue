<script setup lang="ts">
// The mark and the drawn wordmark of components/yelsed/brand in the component library. The winking eye is cut out
// with a mask here, so it can open under the pointer. The cut-outs are black: a mask hides by darkness, and without a
// fill of their own they would take the ink of the logo and leave a faint tint.
const maskId = useId()
const route = useRoute()
// On the homepage the logo goes back to the top; anywhere else it leads home, and says so.
const label = computed(() => (route.path === '/' ? 'header.brand_label' : 'header.brand_home_label'))
</script>

<template>
  <NuxtLink class="brand-logo" to="/#top" :aria-label="$t(label)">
    <svg viewBox="-50 -865 5046 1170" fill="currentColor" aria-hidden="true">
      <mask :id="maskId">
        <rect width="68" height="68" fill="white" />
        <circle cx="30" cy="37" r="6.5" fill="black" />
        <rect class="wink-shut" x="41" y="34.5" width="13" height="5.5" fill="black" />
        <ellipse class="wink-open" cx="47.5" cy="37.25" rx="6.5" ry="6.5" fill="black" />
      </mask>
      <g transform="translate(-30 -848) scale(14.5)">
        <path :mask="`url(#${maskId})`" d="M40 5H46C57 5 63 14 62 25C60 44 42 61 23 61C9 61 2 52 6 40L8 35H15V27H23V19H31V12H40Z" />
      </g>
      <g transform="translate(1041)">
      <path transform="translate(-28)" fill="none" stroke="currentColor" stroke-width="124" stroke-linejoin="round" d="M126 -482C103 -383 121 -337 196 -337C278 -337 309 -420 320 -529C324 -567 332 -583 342 -583C353 -583 355 -562 354 -533C350 -424 374 -306 410 -197C448 -79 474 34 410 115C341 201 163 264 103 188C49 121 148 22 299 -105C437 -221 548 -333 585 -469"/>
      <path transform="translate(578) scale(.48828125 -.48828125)" d="M129 594Q129 714 178 823.5Q227 933 319 1017Q411 1101 544.5 1151Q678 1201 848 1201Q1017 1201 1152.5 1150.5Q1288 1100 1382.5 1012Q1477 924 1527.5 805Q1578 686 1578 550Q1578 533 1577.5 513.5Q1577 494 1575 478H459Q478 425 520.5 381Q563 337 627 305Q691 273 775 255.5Q859 238 961 238Q1063 238 1164 259.5Q1265 281 1357 314L1457 88Q1399 61 1339.5 40.5Q1280 20 1215.5 6.5Q1151 -7 1080.5 -14Q1010 -21 932 -21Q733 -21 583 27Q433 75 332 158Q231 241 180 353Q129 465 129 594ZM1264 709Q1248 758 1214.5 800.5Q1181 843 1131 874.5Q1081 906 1015 924Q949 942 870 942Q786 942 717 923Q648 904 596 872Q544 840 509.5 798Q475 756 459 709Z"/>
      <path transform="translate(1365.4) scale(.48828125 -.48828125)" d="M193 1659H489V0H193Z"/>
      <path transform="translate(1650.9) scale(.48828125 -.48828125)" d="M232 362Q352 290 496 256Q640 222 791 222Q893 222 961 236Q1029 250 1070 272Q1111 294 1128 322Q1145 350 1145 379Q1145 421 1108.5 451Q1072 481 988 481Q949 481 904 476Q859 471 809.5 465.5Q760 460 706.5 455Q653 450 598 450Q478 450 393.5 476Q309 502 256 547Q203 592 179 653.5Q155 715 155 786Q155 876 197 952Q239 1028 317 1083.5Q395 1139 505.5 1170Q616 1201 752 1201Q823 1201 900.5 1192.5Q978 1184 1053 1170Q1128 1156 1197 1137.5Q1266 1119 1319 1098L1226 868Q1113 910 1000.5 934.5Q888 959 769 959Q686 959 628.5 946.5Q571 934 535 913.5Q499 893 482.5 866.5Q466 840 466 811Q466 790 474.5 773Q483 756 502.5 743.5Q522 731 553.5 724.5Q585 718 631 718Q673 718 720 723Q767 728 818 733.5Q869 739 923.5 744Q978 749 1035 749Q1141 749 1220.5 724Q1300 699 1352 654Q1404 609 1430 548Q1456 487 1456 415Q1456 322 1413 242Q1370 162 1285 103.5Q1200 45 1073.5 12Q947 -21 781 -21Q679 -21 584 -8.5Q489 4 403 25.5Q317 47 241.5 76Q166 105 104 138Z"/>
      <path transform="translate(2353.4) scale(.48828125 -.48828125)" d="M129 594Q129 714 178 823.5Q227 933 319 1017Q411 1101 544.5 1151Q678 1201 848 1201Q1017 1201 1152.5 1150.5Q1288 1100 1382.5 1012Q1477 924 1527.5 805Q1578 686 1578 550Q1578 533 1577.5 513.5Q1577 494 1575 478H459Q478 425 520.5 381Q563 337 627 305Q691 273 775 255.5Q859 238 961 238Q1063 238 1164 259.5Q1265 281 1357 314L1457 88Q1399 61 1339.5 40.5Q1280 20 1215.5 6.5Q1151 -7 1080.5 -14Q1010 -21 932 -21Q733 -21 583 27Q433 75 332 158Q231 241 180 353Q129 465 129 594ZM1264 709Q1248 758 1214.5 800.5Q1181 843 1131 874.5Q1081 906 1015 924Q949 942 870 942Q786 942 717 923Q648 904 596 872Q544 840 509.5 798Q475 756 459 709Z"/>
      <path transform="translate(3140.9) scale(.48828125 -.48828125)" d="M94 585Q94 726 147 839.5Q200 953 293.5 1033.5Q387 1114 515.5 1157.5Q644 1201 794 1201Q858 1201 920.5 1193Q983 1185 1040.5 1171Q1098 1157 1148.5 1137.5Q1199 1118 1238 1095V1659H1534V0H1238V111Q1199 84 1146 60Q1093 36 1032 18Q971 0 905.5 -10.5Q840 -21 776 -21Q626 -21 500.5 23Q375 67 285 147Q195 227 144.5 338.5Q94 450 94 585ZM405 585Q405 514 433.5 451Q462 388 515.5 340.5Q569 293 644.5 265.5Q720 238 814 238Q874 238 934 249.5Q994 261 1049.5 282Q1105 303 1153.5 333Q1202 363 1238 400V809Q1193 845 1143 870Q1093 895 1041 911Q989 927 936 934.5Q883 942 833 942Q731 942 651.5 914.5Q572 887 517.5 839Q463 791 434 726Q405 661 405 585Z"/>
      </g>
    </svg>
  </NuxtLink>
</template>

<style scoped>
.brand-logo {
  display: flex;
  align-items: center;
  min-height: var(--touch-target);
  color: var(--ink);
}

.brand-logo svg {
  display: block;
  width: auto;
  height: var(--logo-size-narrow);
  transition: transform var(--duration-feedback) var(--ease-spring);
}

.wink-open {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  transform: scaleY(0.25);
  transition: opacity var(--duration-color), transform var(--duration-feedback);
}

.wink-shut {
  transition: opacity var(--duration-color);
}

.brand-logo:focus-visible .wink-open {
  opacity: 1;
  transform: none;
}

.brand-logo:focus-visible .wink-shut {
  opacity: 0;
}

/* Only where there is a pointer to hover with: a touch screen keeps the hover after a tap, and the eye would stay open. */
@media (hover: hover) {
  .brand-logo:hover .wink-open {
    opacity: 1;
    transform: none;
  }

  .brand-logo:hover .wink-shut {
    opacity: 0;
  }

  .brand-logo:hover svg {
    transform: rotate(calc(var(--lean) * -0.5)) scale(var(--hover-grow));
  }
}

@media (width > 48rem) {
  .brand-logo svg {
    height: var(--logo-size);
  }
}

@media (prefers-reduced-motion: reduce) {
  .brand-logo svg,
  .wink-open,
  .wink-shut {
    transition: none;
  }
}
</style>
