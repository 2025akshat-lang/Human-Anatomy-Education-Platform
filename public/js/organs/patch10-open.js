/* Freeze-free 4D routing for truly new custom patch10 GLB models */
(() => {
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const show = (mKey) => {
    if (!window.ORGAN_DATA || !window.ORGAN_DATA[mKey]) return false;
    remove();
    frame = document.createElement('iframe');
    frame.id = 'patch10-organs-view';
    frame.title = '4D Anatomical Micro-Model';
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(mKey);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:44;background:#05090d';
    document.body.appendChild(frame);
    return true;
  };

  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (e.data?.type === 'organs:close') remove();
  });

  const prevClose = window.closeDetailView;
  window.closeDetailView = () => { remove(); if (prevClose) prevClose(); };

  // Heart View inside support for any new cardiac patch10 models (e.g., right_ventricle, left_atrium)
  const heartP10Routes = [
    [/right ventricle|moderator band|conus|infundibulum/i, 'right_ventricle_1'],
    [/left atrium|left auricle|pulmonary vein opening/i, 'left_atrium_1']
  ];
  const findHeartP10 = (partName) => {
    const hit = heartP10Routes.find(([rx]) => rx.test(partName || ''));
    return hit && window.ORGAN_DATA?.[hit[1]] ? hit[1] : null;
  };

  const syncHeartP10Btn = () => {
    const dn = document.getElementById('dn');
    if (!dn || dn.hidden) return;
    const title = document.getElementById('dtt')?.textContent || '';
    const partName = dn.querySelector('b')?.textContent?.trim() || '';
    if (!/Heart/i.test(title) || !partName) return;
    const mKey = findHeartP10(partName);
    if (!mKey) return;
    const mv = dn.querySelector('#mv');
    if (mv && mv.dataset.patch10Model !== mKey) {
      mv.textContent = 'View inside';
      mv.dataset.patch10Model = mKey;
      const mvf = document.getElementById('mvf');
      if (mvf) mvf.textContent = 'View inside \u25b8';
    }
  };

  ['dc', 'dl'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('pointerup', () => setTimeout(syncHeartP10Btn, 70), { passive: true });
  });

  const dn = document.getElementById('dn');
  if (dn) {
    const origClick = dn.onclick;
    dn.onclick = function(e) {
      if (e?.target?.id === 'mv' && e.target.dataset.patch10Model) {
        if (show(e.target.dataset.patch10Model)) return;
      }
      if (typeof origClick === 'function') return origClick.apply(this, arguments);
    };
  }

  const vascP10Routes = [
    [/(A2\ Segment\ of\ Anterior\ Cerebral\ Artery)/i, 'A2_Segment_of_Anterior_Cerebral_Artery'],
    [/(A3\ Segment\ of\ Anterior\ Cerebral\ Artery)/i, 'A3_Segment_of_Anterior_Cerebral_Artery'],
    [/(Abducens\ Nerve\ Rootlets)/i, 'Abducens_Nerve_Rootlets'],
    [/(Accessory\ Nerve\ Cranial\ Root)/i, 'Accessory_Nerve_Cranial_Root'],
    [/(Accessory\ Nerve\ Spinal\ Root)/i, 'Accessory_Nerve_Spinal_Root'],
    [/(Adrenal\ Suprarenal\ Arteries)/i, 'Adrenal_Suprarenal_Arteries'],
    [/(Alvear\ Pathway)/i, 'Alvear_Pathway'],
    [/(Angular\ Artery)/i, 'Angular_Artery'],
    [/(Anterior\ Cerebral\ Artery)/i, 'Anterior_Cerebral_Artery'],
    [/(Anterior\ Cerebral\ Veins)/i, 'Anterior_Cerebral_Veins'],
    [/(Anterior\ Corticospinal\ Tract)/i, 'Anterior_Corticospinal_Tract'],
    [/(Anterior\ Limb\ Callosal\ Fibres)/i, 'Anterior_Limb_Callosal_Fibres'],
    [/(Anterior\ Middle\ Posterior\ Temporal\ Arteries)/i, 'Anterior_Middle_Posterior_Temporal_Arteries'],
    [/(Anterior\ Parietal\ Artery)/i, 'Anterior_Parietal_Artery'],
    [/(Anterior\ Posterior\ Tibial\ and\ Dorsalis\ Pedis)/i, 'Anterior_Posterior_Tibial_and_Dorsalis_Pedis'],
    [/(Anterior\ Spinal\ Artery)/i, 'Anterior_Spinal_Artery'],
    [/(Aortic\ Sac\ and\ Dorsal\ Aortae)/i, 'Aortic_Sac_and_Dorsal_Aortae'],
    [/(Aortic\ Sinuses\ of\ Valsalva)/i, 'Aortic_Sinuses_of_Valsalva'],
    [/(Aortic\ Valve\ Commissures)/i, 'Aortic_Valve_Commissures'],
    [/(Axillary\ and\ Brachial\ Arteries)/i, 'Axillary_and_Brachial_Arteries'],
    [/(Azygos\ and\ Hemiazygos\ Venous\ System)/i, 'Azygos_and_Hemiazygos_Venous_System'],
    [/(Baroreceptor\ Pathways)/i, 'Baroreceptor_Pathways'],
    [/(Basal\ Ganglia)/i, 'Basal_Ganglia'],
    [/(Basket\ Interneuron)/i, 'Basket_Interneuron'],
    [/(Betz\ Cell)/i, 'Betz_Cell'],
    [/(Bipolar\ Neuron)/i, 'Bipolar_Neuron'],
    [/(Bronchial\ Arteries)/i, 'Bronchial_Arteries'],
    [/(Cajal\ Retzius\ Cell)/i, 'Cajal_Retzius_Cell'],
    [/(Calcarine\ Artery)/i, 'Calcarine_Artery'],
    [/(Callosal\ Radiations)/i, 'Callosal_Radiations'],
    [/(Callosomarginal\ Artery)/i, 'Callosomarginal_Artery'],
    [/(Cancellous\ Bone)/i, 'Cancellous_Bone'],
    [/(Cardiac\ Adipocytes)/i, 'Cardiac_Adipocytes'],
    [/(Cardiac\ Afferent\ Fibres)/i, 'Cardiac_Afferent_Fibres'],
    [/(Cardiac\ Cell\ Nuclei)/i, 'Cardiac_Cell_Nuclei'],
    [/(Cardiac\ Collagen\ Fibres)/i, 'Cardiac_Collagen_Fibres'],
    [/(Cardiac\ Efferent\ Fibres)/i, 'Cardiac_Efferent_Fibres'],
    [/(Cardiac\ Elastic\ Fibres)/i, 'Cardiac_Elastic_Fibres'],
    [/(Cardiac\ Extracellular\ Matrix)/i, 'Cardiac_Extracellular_Matrix'],
    [/(Cardiac\ Fibroblasts)/i, 'Cardiac_Fibroblasts'],
    [/(Cardiac\ Ganglia)/i, 'Cardiac_Ganglia'],
    [/(Cardiac\ Lymphatic\ Drainage\ Pathways)/i, 'Cardiac_Lymphatic_Drainage_Pathways'],
    [/(Cardiac\ Nerve\ Fibres)/i, 'Cardiac_Nerve_Fibres'],
    [/(Cardiac\ Stem\ Progenitor\ Cells)/i, 'Cardiac_Stem_Progenitor_Cells'],
    [/(Cavernous\ Sinus\ Venous\ Connections)/i, 'Cavernous_Sinus_Venous_Connections'],
    [/(Central\ Artery\ of\ MCA)/i, 'Central_Artery_of_MCA'],
    [/(Central\ Tegmental\ Tract)/i, 'Central_Tegmental_Tract'],
    [/(Central\ Tegmental\ Tract\ in\ Pons)/i, 'Central_Tegmental_Tract_in_Pons'],
    [/(Cephalic\ Basilic\ Median\ Cubital\ Veins)/i, 'Cephalic_Basilic_Median_Cubital_Veins'],
    [/(Cerebral\ Peduncle)/i, 'Cerebral_Peduncle'],
    [/(Cervical\ Cardiac\ Nerves)/i, 'Cervical_Cardiac_Nerves'],
    [/(Chandelier\ Cell)/i, 'Chandelier_Cell'],
    [/(Chemoreceptor\ Pathways)/i, 'Chemoreceptor_Pathways'],
    [/(Choroid\ Plexus\ Epithelial\ Cell)/i, 'Choroid_Plexus_Epithelial_Cell'],
    [/(Cingulum\ Hippocampal\ Segment)/i, 'Cingulum_Hippocampal_Segment'],
    [/(Cingulum\ Parahippocampal\ Segment)/i, 'Cingulum_Parahippocampal_Segment'],
    [/(Claustrocortical\ Fibres)/i, 'Claustrocortical_Fibres'],
    [/(Cochlear\ Nerve\ Root)/i, 'Cochlear_Nerve_Root'],
    [/(Commissure\ of\ Inferior\ Colliculus)/i, 'Commissure_of_Inferior_Colliculus'],
    [/(Commissure\ of\ Optic\ Chiasm)/i, 'Commissure_of_Optic_Chiasm'],
    [/(Commissure\ of\ Superior\ Colliculus)/i, 'Commissure_of_Superior_Colliculus'],
    [/(Common\ Internal\ External\ Iliac\ Arteries\ Veins)/i, 'Common_Internal_External_Iliac_Arteries_Veins'],
    [/(Conducting\ Cells)/i, 'Conducting_Cells'],
    [/(Contractile\ Cardiomyocytes)/i, 'Contractile_Cardiomyocytes'],
    [/(Conus\ Arteriosus)/i, 'Conus_Arteriosus'],
    [/(Coronary\ Artery\ Development)/i, 'Coronary_Artery_Development'],
    [/(Coronary\ Sinus\ Valve)/i, 'Coronary_Sinus_Valve'],
    [/(Coronary\ Vein\ Development)/i, 'Coronary_Vein_Development'],
    [/(Cortical\ Bridging\ Veins)/i, 'Cortical_Bridging_Veins'],
    [/(Corticohypothalamic\ Fibres)/i, 'Corticohypothalamic_Fibres'],
    [/(Corticomesencephalic\ Fibres)/i, 'Corticomesencephalic_Fibres'],
    [/(Corticoolivary\ Fibres)/i, 'Corticoolivary_Fibres'],
    [/(Corticopontocerebellar\ Pathway)/i, 'Corticopontocerebellar_Pathway'],
    [/(Corticoreticular\ Tract)/i, 'Corticoreticular_Tract'],
    [/(Corticorubral\ Tract)/i, 'Corticorubral_Tract'],
    [/(Corticostriatal\ Fibres)/i, 'Corticostriatal_Fibres'],
    [/(Corticostriatal\ Tract)/i, 'Corticostriatal_Tract'],
    [/(Corticotectal\ Tract)/i, 'Corticotectal_Tract'],
    [/(Corticothalamic\ Fibres)/i, 'Corticothalamic_Fibres'],
    [/(Cuneate\ Nucleus\ of\ Accessory\ Nerve)/i, 'Cuneate_Nucleus_of_Accessory_Nerve'],
    [/(Decussation\ of\ Superior\ Cerebellar\ Peduncles)/i, 'Decussation_of_Superior_Cerebellar_Peduncles'],
    [/(Deep\ Middle\ Cerebral\ Vein)/i, 'Deep_Middle_Cerebral_Vein'],
    [/(Deep\ and\ Superficial\ Palmar\ Arches)/i, 'Deep_and_Superficial_Palmar_Arches'],
    [/(Dentatorubrothalamic\ Tract)/i, 'Dentatorubrothalamic_Tract'],
    [/(Dentatothalamic\ Tract)/i, 'Dentatothalamic_Tract'],
    [/(Dorsal\ Longitudinal\ Fasciculus)/i, 'Dorsal_Longitudinal_Fasciculus'],
    [/(Double\ Bouquet\ Cell)/i, 'Double_Bouquet_Cell'],
    [/(Ductus\ Arteriosus)/i, 'Ductus_Arteriosus'],
    [/(Endothelial\ Cells\ and\ Elastic\ Laminae)/i, 'Endothelial_Cells_and_Elastic_Laminae'],
    [/(Entorhinal\ Hippocampal\ Pathway)/i, 'Entorhinal_Hippocampal_Pathway'],
    [/(External\ Capsule)/i, 'External_Capsule'],
    [/(External\ Carotid\ Branches)/i, 'External_Carotid_Branches'],
    [/(Extreme\ Capsule)/i, 'Extreme_Capsule'],
    [/(Extreme\ Capsule\ Fibre\ System)/i, 'Extreme_Capsule_Fibre_System'],
    [/(Facial\ Nerve\ Rootlets)/i, 'Facial_Nerve_Rootlets'],
    [/(Fascial\ Spread\ Pathways)/i, 'Fascial_Spread_Pathways'],
    [/(Femoral\ and\ Profunda\ Femoris\ Arteries)/i, 'Femoral_and_Profunda_Femoris_Arteries'],
    [/(Fibrous\ Astrocyte)/i, 'Fibrous_Astrocyte'],
    [/(Fornix\ Postcommissural\ Fibres)/i, 'Fornix_Postcommissural_Fibres'],
    [/(Fornix\ Precommissural\ Fibres)/i, 'Fornix_Precommissural_Fibres'],
    [/(Fronto\ Striatal\ Fibres)/i, 'Fronto_Striatal_Fibres'],
    [/(Frontopolar\ Artery)/i, 'Frontopolar_Artery'],
    [/(Frontopontine\ Fibres)/i, 'Frontopontine_Fibres'],
    [/(Giant\ Pyramidal\ Cell\ Population)/i, 'Giant_Pyramidal_Cell_Population'],
    [/(Gigantocellular\ Reticular\ Nucleus)/i, 'Gigantocellular_Reticular_Nucleus'],
    [/(Glossopharyngeal\ Nerve\ Rootlets)/i, 'Glossopharyngeal_Nerve_Rootlets'],
    [/(Golgi\ Type\ II\ Neuron)/i, 'Golgi_Type_II_Neuron'],
    [/(Golgi\ Type\ I\ Neuron)/i, 'Golgi_Type_I_Neuron'],
    [/(Gonadal\ Arteries\ and\ Veins)/i, 'Gonadal_Arteries_and_Veins'],
    [/(Great\ and\ Small\ Saphenous\ Veins)/i, 'Great_and_Small_Saphenous_Veins'],
    [/(Hippocampal\ Commissure)/i, 'Hippocampal_Commissure'],
    [/(Hippocampal\ Entorhinal\ Pathway)/i, 'Hippocampal_Entorhinal_Pathway'],
    [/(Hypoglossal\ Nerve\ Rootlets)/i, 'Hypoglossal_Nerve_Rootlets'],
    [/(Inferior\ Cerebellar\ Peduncle\ Fibres)/i, 'Inferior_Cerebellar_Peduncle_Fibres'],
    [/(Inferior\ Cerebral\ Veins)/i, 'Inferior_Cerebral_Veins'],
    [/(Inferior\ Thalamic\ Radiation)/i, 'Inferior_Thalamic_Radiation'],
    [/(Inferior\ Thalamostriate\ Vein)/i, 'Inferior_Thalamostriate_Vein'],
    [/(Inferior\ Vermian\ Vein)/i, 'Inferior_Vermian_Vein'],
    [/(Intercalated\ Amygdaloid\ Cell\ Masses)/i, 'Intercalated_Amygdaloid_Cell_Masses'],
    [/(Internal\ Capsule)/i, 'Internal_Capsule'],
    [/(Internal\ Carotid\ Segments)/i, 'Internal_Carotid_Segments'],
    [/(Internal\ Frontal\ Arteries)/i, 'Internal_Frontal_Arteries'],
    [/(Internal\ Jugular\ Vein)/i, 'Internal_Jugular_Vein'],
    [/(Internal\ Thoracic\ Mammary\ Artery)/i, 'Internal_Thoracic_Mammary_Artery'],
    [/(Intervenous\ Tubercle)/i, 'Intervenous_Tubercle'],
    [/(Lateral\ Corticospinal\ Tract)/i, 'Lateral_Corticospinal_Tract'],
    [/(Lateral\ Orbitofrontal\ Artery)/i, 'Lateral_Orbitofrontal_Artery'],
    [/(Lateral\ Paragigantocellular\ Nucleus)/i, 'Lateral_Paragigantocellular_Nucleus'],
    [/(Left\ Inferior\ Pulmonary\ Vein\ Opening)/i, 'Left_Inferior_Pulmonary_Vein_Opening'],
    [/(Left\ Superior\ Pulmonary\ Vein\ Opening)/i, 'Left_Superior_Pulmonary_Vein_Opening'],
    [/(Left\ Ventricular\ Outflow\ Tract)/i, 'Left_Ventricular_Outflow_Tract'],
    [/(Left\ Ventricular\ Trabecular\ Architecture)/i, 'Left_Ventricular_Trabecular_Architecture'],
    [/(Lenticular\ Fasciculus)/i, 'Lenticular_Fasciculus'],
    [/(Limbic\ Striatum)/i, 'Limbic_Striatum'],
    [/(Limbus\ of\ Fossa\ Ovalis)/i, 'Limbus_of_Fossa_Ovalis'],
    [/(Long\ Association\ Fibres)/i, 'Long_Association_Fibres'],
    [/(Lymphatic\ Capillaries\ and\ Endothelial\ Cells)/i, 'Lymphatic_Capillaries_and_Endothelial_Cells'],
    [/(M3\ Segment\ of\ Middle\ Cerebral\ Artery)/i, 'M3_Segment_of_Middle_Cerebral_Artery'],
    [/(M4\ Segment\ of\ Middle\ Cerebral\ Artery)/i, 'M4_Segment_of_Middle_Cerebral_Artery'],
    [/(Magnocellular\ Reticular\ Nucleus)/i, 'Magnocellular_Reticular_Nucleus'],
    [/(Mammillotegmental\ Tract)/i, 'Mammillotegmental_Tract'],
    [/(Martinotti\ Cell)/i, 'Martinotti_Cell'],
    [/(Medial\ Longitudinal\ Fasciculus)/i, 'Medial_Longitudinal_Fasciculus'],
    [/(Medial\ Magnocellular\ Division\ of\ Mediodorsal\ Nucleus)/i, 'Medial_Magnocellular_Division_of_Mediodorsal_Nucleus'],
    [/(Medial\ Parvocellular\ Division\ of\ Mediodorsal\ Nucleus)/i, 'Medial_Parvocellular_Division_of_Mediodorsal_Nucleus'],
    [/(Medullary\ Veins)/i, 'Medullary_Veins'],
    [/(Mesencephalic\ Reticular\ Formation)/i, 'Mesencephalic_Reticular_Formation'],
    [/(Mesencephalic\ Trigeminal\ Nucleus)/i, 'Mesencephalic_Trigeminal_Nucleus'],
    [/(Middle\ Cerebellar\ Peduncle\ Fibres)/i, 'Middle_Cerebellar_Peduncle_Fibres'],
    [/(Middle\ Cerebral\ Artery)/i, 'Middle_Cerebral_Artery'],
    [/(Middle\ Longitudinal\ Fasciculus)/i, 'Middle_Longitudinal_Fasciculus'],
    [/(Middle\ and\ Posterior\ Cerebral\ Veins)/i, 'Middle_and_Posterior_Cerebral_Veins'],
    [/(Mirror\ Neuron\ System)/i, 'Mirror_Neuron_System'],
    [/(Mossy\ Fibre\ Pathway)/i, 'Mossy_Fibre_Pathway'],
    [/(Multipolar\ Neuron)/i, 'Multipolar_Neuron'],
    [/(Myocyte\ Contractile\ Architecture)/i, 'Myocyte_Contractile_Architecture'],
    [/(Nebulin\ Related\ Architecture)/i, 'Nebulin_Related_Architecture'],
    [/(Neurogliaform\ Cell)/i, 'Neurogliaform_Cell'],
    [/(Nucleus\ of\ Solitary\ Tract\ Cardiorespiratory\ Part)/i, 'Nucleus_of_Solitary_Tract_Cardiorespiratory_Part'],
    [/(Nucleus\ of\ Solitary\ Tract\ Gustatory\ Part)/i, 'Nucleus_of_Solitary_Tract_Gustatory_Part'],
    [/(OPC\ Cell)/i, 'OPC_Cell'],
    [/(Oblique\ Pericardial\ Sinus)/i, 'Oblique_Pericardial_Sinus'],
    [/(Occipitopontine\ Fibres)/i, 'Occipitopontine_Fibres'],
    [/(Oculomotor\ Nerve\ Rootlets)/i, 'Oculomotor_Nerve_Rootlets'],
    [/(Olfactory\ Bulb\ Granule\ Cell\ Layer)/i, 'Olfactory_Bulb_Granule_Cell_Layer'],
    [/(Olfactory\ Bulb\ Mitral\ Cell\ Layer)/i, 'Olfactory_Bulb_Mitral_Cell_Layer'],
    [/(Olfactory\ Tract)/i, 'Olfactory_Tract'],
    [/(Opening\ of\ Coronary\ Sinus)/i, 'Opening_of_Coronary_Sinus'],
    [/(Optic\ Nerve\ Intracranial\ Segment)/i, 'Optic_Nerve_Intracranial_Segment'],
    [/(Optic\ Tract)/i, 'Optic_Tract'],
    [/(Orbitofrontal\ Artery)/i, 'Orbitofrontal_Artery'],
    [/(Osteocyte\ Lacuna)/i, 'Osteocyte_Lacuna'],
    [/(Outflow\ Tract\ Septation)/i, 'Outflow_Tract_Septation'],
    [/(P3\ Segment\ of\ Posterior\ Cerebral\ Artery)/i, 'P3_Segment_of_Posterior_Cerebral_Artery'],
    [/(P4\ Segment\ of\ Posterior\ Cerebral\ Artery)/i, 'P4_Segment_of_Posterior_Cerebral_Artery'],
    [/(Pacemaker\ Cells)/i, 'Pacemaker_Cells'],
    [/(Paracentral\ Artery)/i, 'Paracentral_Artery'],
    [/(Paragigantocellular\ Nucleus)/i, 'Paragigantocellular_Nucleus'],
    [/(Paraventricular\ Hypothalamic\ Magnocellular\ Division)/i, 'Paraventricular_Hypothalamic_Magnocellular_Division'],
    [/(Paraventricular\ Hypothalamic\ Parvocellular\ Division)/i, 'Paraventricular_Hypothalamic_Parvocellular_Division'],
    [/(Parietal\ Artery\ of\ ACA)/i, 'Parietal_Artery_of_ACA'],
    [/(Parieto\ Occipital\ Artery)/i, 'Parieto_Occipital_Artery'],
    [/(Parvocellular\ Reticular\ Nucleus)/i, 'Parvocellular_Reticular_Nucleus'],
    [/(Pericardial\ Nerve\ Supply)/i, 'Pericardial_Nerve_Supply'],
    [/(Perivascular\ Astrocyte\ Endfoot)/i, 'Perivascular_Astrocyte_Endfoot'],
    [/(Pineal\ Glial\ Cells)/i, 'Pineal_Glial_Cells'],
    [/(Pontine\ Arteries)/i, 'Pontine_Arteries'],
    [/(Pontocerebellar\ Fibres)/i, 'Pontocerebellar_Fibres'],
    [/(Popliteal\ and\ Sural\ Arteries)/i, 'Popliteal_and_Sural_Arteries'],
    [/(Posterior\ Cerebral\ Artery)/i, 'Posterior_Cerebral_Artery'],
    [/(Posterior\ Choroidal\ Arteries)/i, 'Posterior_Choroidal_Arteries'],
    [/(Posterior\ Limb\ Callosal\ Fibres)/i, 'Posterior_Limb_Callosal_Fibres'],
    [/(Posterior\ Meningeal\ Artery)/i, 'Posterior_Meningeal_Artery'],
    [/(Posterior\ Parietal\ Artery)/i, 'Posterior_Parietal_Artery'],
    [/(Posterior\ Spinal\ Arteries)/i, 'Posterior_Spinal_Arteries'],
    [/(Posterior\ and\ Anterior\ Intercostal\ Arteries\ Veins)/i, 'Posterior_and_Anterior_Intercostal_Arteries_Veins'],
    [/(Precentral\ Artery)/i, 'Precentral_Artery'],
    [/(Protoplasmic\ Astrocyte)/i, 'Protoplasmic_Astrocyte'],
    [/(Pulmonary\ Venous\ Vestibule)/i, 'Pulmonary_Venous_Vestibule'],
    [/(Purkinje\ Neuron)/i, 'Purkinje_Neuron'],
    [/(Pyramidal\ Tract)/i, 'Pyramidal_Tract'],
    [/(Radial\ Glial\ Cell)/i, 'Radial_Glial_Cell'],
    [/(Radial\ Glial\ Scaffold)/i, 'Radial_Glial_Scaffold'],
    [/(Radial\ Medullary\ Veins)/i, 'Radial_Medullary_Veins'],
    [/(Radial\ and\ Ulnar\ Arteries)/i, 'Radial_and_Ulnar_Arteries'],
    [/(Recurrent\ Artery\ of\ Heubner)/i, 'Recurrent_Artery_of_Heubner'],
    [/(Referred\ Pain\ Pathways)/i, 'Referred_Pain_Pathways'],
    [/(Reticulospinal\ Tract)/i, 'Reticulospinal_Tract'],
    [/(Retrolenticular\ Part\ of\ Internal\ Capsule)/i, 'Retrolenticular_Part_of_Internal_Capsule'],
    [/(Right\ Inferior\ Pulmonary\ Vein\ Opening)/i, 'Right_Inferior_Pulmonary_Vein_Opening'],
    [/(Right\ Superior\ Pulmonary\ Vein\ Opening)/i, 'Right_Superior_Pulmonary_Vein_Opening'],
    [/(Right\ Ventricular\ Outflow\ Tract)/i, 'Right_Ventricular_Outflow_Tract'],
    [/(Rubrospinal\ Tract)/i, 'Rubrospinal_Tract'],
    [/(Schaffer\ Collateral\ Pathway)/i, 'Schaffer_Collateral_Pathway'],
    [/(Septal\ Veins)/i, 'Septal_Veins'],
    [/(Septohippocampal\ Pathway)/i, 'Septohippocampal_Pathway'],
    [/(Short\ Association\ Fibres)/i, 'Short_Association_Fibres'],
    [/(Sinus\ Venarum)/i, 'Sinus_Venarum'],
    [/(Sinus\ Venosus)/i, 'Sinus_Venosus'],
    [/(Spiny\ Stellate\ Neuron)/i, 'Spiny_Stellate_Neuron'],
    [/(Striate\ Veins)/i, 'Striate_Veins'],
    [/(Subcallosal\ Fasciculus)/i, 'Subcallosal_Fasciculus'],
    [/(Subclavian\ Artery)/i, 'Subclavian_Artery'],
    [/(Subcortical\ Veins)/i, 'Subcortical_Veins'],
    [/(Subependymal\ Veins)/i, 'Subependymal_Veins'],
    [/(Sublenticular\ Part\ of\ Internal\ Capsule)/i, 'Sublenticular_Part_of_Internal_Capsule'],
    [/(Substantia\ Nigra\ Pars\ Compacta\ Dopamine\ Cells)/i, 'Substantia_Nigra_Pars_Compacta_Dopamine_Cells'],
    [/(Subthalamic\ Fasciculus)/i, 'Subthalamic_Fasciculus'],
    [/(Superior\ Longitudinal\ Fasciculus\ I)/i, 'Superior_Longitudinal_Fasciculus_I'],
    [/(Superior\ Longitudinal\ Fasciculus\ III)/i, 'Superior_Longitudinal_Fasciculus_III'],
    [/(Superior\ Thalamostriate\ Vein)/i, 'Superior_Thalamostriate_Vein'],
    [/(Superior\ Vermian\ Vein)/i, 'Superior_Vermian_Vein'],
    [/(Sylvian\ Veins)/i, 'Sylvian_Veins'],
    [/(Sympathetic\ Cardiac\ Nerves)/i, 'Sympathetic_Cardiac_Nerves'],
    [/(Tectospinal\ Tract)/i, 'Tectospinal_Tract'],
    [/(Temporoccipital\ Artery)/i, 'Temporoccipital_Artery'],
    [/(Temporoparietal\ Junction\ Fibres)/i, 'Temporoparietal_Junction_Fibres'],
    [/(Temporopolar\ Artery)/i, 'Temporopolar_Artery'],
    [/(Temporopontine\ Fibres)/i, 'Temporopontine_Fibres'],
    [/(Thalamic\ Fasciculus)/i, 'Thalamic_Fasciculus'],
    [/(Thalamocortical\ Radiations)/i, 'Thalamocortical_Radiations'],
    [/(Thalamogeniculate\ Arteries)/i, 'Thalamogeniculate_Arteries'],
    [/(Thoracic\ Cardiac\ Nerves)/i, 'Thoracic_Cardiac_Nerves'],
    [/(Transverse\ Pericardial\ Sinus)/i, 'Transverse_Pericardial_Sinus'],
    [/(Transverse\ Pontine\ Veins)/i, 'Transverse_Pontine_Veins'],
    [/(Trochlear\ Nerve\ Decussation)/i, 'Trochlear_Nerve_Decussation'],
    [/(Truncus\ Arteriosus)/i, 'Truncus_Arteriosus'],
    [/(Tufted\ Cells)/i, 'Tufted_Cells'],
    [/(U\ Fibres)/i, 'U_Fibres'],
    [/(Unipolar\ Brush\ Cell)/i, 'Unipolar_Brush_Cell'],
    [/(Uterine\ and\ Spiral\ Arteries)/i, 'Uterine_and_Spiral_Arteries'],
    [/(Vagus\ Nerve\ Cardiac\ Branches)/i, 'Vagus_Nerve_Cardiac_Branches'],
    [/(Vagus\ Nerve\ Rootlets)/i, 'Vagus_Nerve_Rootlets'],
    [/(Vascular\ Adventitial\ Cells)/i, 'Vascular_Adventitial_Cells'],
    [/(Vascular\ Smooth\ Muscle\ Cells)/i, 'Vascular_Smooth_Muscle_Cells'],
    [/(Ventral\ Anterior\ Magnocellular\ Nucleus)/i, 'Ventral_Anterior_Magnocellular_Nucleus'],
    [/(Ventral\ Anterior\ Parvocellular\ Nucleus)/i, 'Ventral_Anterior_Parvocellular_Nucleus'],
    [/(Ventral\ Posteromedial\ Magnocellular\ Nucleus)/i, 'Ventral_Posteromedial_Magnocellular_Nucleus'],
    [/(Ventral\ Posteromedial\ Parvocellular\ Nucleus)/i, 'Ventral_Posteromedial_Parvocellular_Nucleus'],
    [/(Vertebral\ Artery)/i, 'Vertebral_Artery'],
    [/(Vestibulospinal\ Tract)/i, 'Vestibulospinal_Tract'],
    [/(Von\ Economo\ Neuron)/i, 'Von_Economo_Neuron'],
    [/(Superior\ Temporal\ Sulcus\ Posterior\ Part|Superior\ Temporal\ Sulcus\ Anterior\ Part|Intraparietal\ Sulcus\ Posterior\ Part|Intraparietal\ Sulcus\ Anterior\ Part|Transverse\ Cerebral\ Fissure|Lunate\ Sulcus)/i, 'brain_sulci_1'],
    [/(Posterior\ Tricuspid\ Leaflet|Anterior\ Tricuspid\ Leaflet|Septal\ Tricuspid\ Leaflet|Posterior\ Mitral\ Leaflet|Anterior\ Mitral\ Leaflet|Right\ Coronary\ Cusp|Left\ Coronary\ Cusp|Non\ Coronary\ Cusp|Tricuspid\ Annulus|Mitral\ Annulus)/i, 'cardiac_valves_1'],
    [/(Hernia\ Prone\ Anatomical\ Regions|Rotator\ Cuff\ Functional\ Unit|Femoral\ Triangle\ Contents|Joint\ Stability\ and\ ROM|Inguinal\ Canal\ Contents|Cubital\ Tunnel\ Contents|Carpal\ Tunnel\ Contents|Tendon\ Sheath\ Anatomy|Compartment\ Anatomy)/i, 'clinical_anatomy_part1'],
    [/(Right\ Pulmonary\ Surface|Right\ and\ Left\ Borders|Left\ Pulmonary\ Surface|Diaphragmatic\ Surface|Sternocostal\ Surface|Inferior\ Border|Superior\ Border|Apex\ of\ Heart|Base\ of\ Heart)/i, 'ext_heart_1'],
    [/(Posterior\ Interventricular\ Sulcus|Anterior\ Interventricular\ Sulcus|Atrioventricular\ Groove|Cardiac\ Silhouette|Coronary\ Sulcus|Crux\ of\ Heart|Obtuse\ Margin|Acute\ Margin|Cardiac\ Axis)/i, 'ext_heart_2'],
    [/(Right\ Inferior\ Pulmonary\ Vein\ Opening|Right\ Superior\ Pulmonary\ Vein\ Opening|Left\ Superior\ Pulmonary\ Vein\ Opening|Left\ Atrial\ Septal\ Surface|Left\ Atrial\ Posterior\ Wall|Left\ Atrial\ Anterior\ Wall|Left\ Atrial\ Appendage|Left\ Atrial\ Floor|Left\ Atrial\ Roof|Left\ Auricle)/i, 'left_atrium_1'],
    [/(Left\ Inferior\ Pulmonary\ Vein\ Opening|Left\ Atrial\ Appendage\ Trabeculae|Interatrial\ Septal\ Relationship|Left\ Atrial\ Pectinate\ Muscles|Left\ Atrioventricular\ Opening|Pulmonary\ Venous\ Vestibule|Left\ Atrial\ Endocardium|Left\ Atrial\ Myocardium|Left\ Atrial\ Epicardium)/i, 'left_atrium_2'],
    [/(Anterior\ Papillary\ Muscle\ RV|RV\ Trabeculated\ Portion|Septomarginal\ Trabecula|Supraventricular\ Crest|Trabeculae\ Carneae\ RV|RV\ Outlet\ Portion|RV\ Inlet\ Portion|Conus\ Arteriosus|Moderator\ Band|Infundibulum)/i, 'right_ventricle_1'],
    [/(Right\ Ventricular\ Outflow\ Tract|Right\ Ventricular\ Septal\ Wall|Posterior\ Papillary\ Muscle\ RV|Right\ Ventricular\ Free\ Wall|Right\ Ventricular\ Myocardium|Right\ Ventricular\ Inlet|Septal\ Papillary\ Muscle|Right\ Ventricular\ Apex|Chordae\ Tendineae\ RV)/i, 'right_ventricle_2'],
    [/(Common\ Internal\ External\ Iliac\ Arteries\ Veins|Uterine\ and\ Spiral\ Arteries|Gonadal\ Arteries\ and\ Veins|Adrenal\ Suprarenal\ Arteries|Celiac\ Trunk\ Branches)/i, 'vasc_abdomen_pelvis'],
    [/(Superior\ and\ Inferior\ Petrosal\ Sinuses|Cavernous\ Sinus\ Venous\ Connections|Inferior\ Sagittal\ Sinus|Confluence\ of\ Sinuses|Occipital\ Sinus|Straight\ Sinus)/i, 'vasc_dural_sinuses'],
    [/(Internal\ Carotid\ Segments|External\ Carotid\ Branches|External\ Jugular\ Vein|Common\ Carotid\ Artery|Internal\ Jugular\ Vein|Subclavian\ Artery|Vertebral\ Artery)/i, 'vasc_head_neck'],
    [/(Anterior\ Posterior\ Tibial\ and\ Dorsalis\ Pedis|Femoral\ and\ Profunda\ Femoris\ Arteries|Cephalic\ Basilic\ Median\ Cubital\ Veins|Deep\ and\ Superficial\ Palmar\ Arches|Great\ and\ Small\ Saphenous\ Veins|Axillary\ and\ Brachial\ Arteries|Popliteal\ and\ Sural\ Arteries|Radial\ and\ Ulnar\ Arteries)/i, 'vasc_limbs'],
    [/(Posterior\ and\ Anterior\ Intercostal\ Arteries\ Veins|Azygos\ and\ Hemiazygos\ Venous\ System|Internal\ Thoracic\ Mammary\ Artery|Aortic\ Sinuses\ of\ Valsalva|Bronchial\ Arteries)/i, 'vasc_thorax']
  ];

  const prevOpen = window.openDV;
  if (typeof prevOpen === 'function') {
    window.openDV = (mesh, live) => {
      const name = mesh?.userData?.name || '';
      const is4D = window.AtlasModes && typeof window.AtlasModes.isLive === 'function' && window.AtlasModes.isLive();
      if (is4D && name) {
        const hit = vascP10Routes.find(([rx]) => rx.test(name));
        if (hit && show(hit[1])) return;
      }
      return prevOpen(mesh, live);
    };
  }
})();
