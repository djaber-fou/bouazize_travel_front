<template>
    <Hero/>
    <Hotels />
    <Services/>
    <VisaEtudes />
    <VoyageOrganiseDestinations />
    <OmraOffers />
</template>

<script setup>
import Hero from '~/components/home/Hero.vue';
import Hotels from '~/components/home/Hotels.vue';
import Services from '~/components/home/Services.vue';
import VisaEtudes from '~/components/home/VisaEtudes.vue';
import VoyageOrganiseDestinations from '~/components/home/VoyageOrganiseDestinations.vue';
import OmraOffers from '~/components/home/OmraOffers.vue';

definePageMeta({
    layout: 'second'
})
</script>

<style scoped>
</style>
