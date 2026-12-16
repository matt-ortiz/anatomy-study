"""Diagram spec for the Nervous System unit (neurons, CNS, PNS).

Figures were pulled from the three class slide decks (saved in source/nervous/).
Boxes are (x, y, w, h) in the original image's pixels, measured with OCR and
then padded by PAD on every side by the build script.

"gray" boxes are the labels the teacher covered with dark gray boxes on her
slides (not on the test); the build paints over them. Labels left out of
"labels" stay printed on the picture and aren't quizzed.

source/nervous/spinal-cord-section.png is Fig 7.19 with the two labels the
teacher drew on her slide (ventral median fissure, dorsal median sulcus) added.
"""

UNIT = "nervous"
PAD = 3
FONT_PX = 13

DIAGRAMS = [
    # ------------------------------------------------ Neurons & support cells
    {
        "id": "organization", "section": "tissue", "title": "Organization of the nervous system (Fig 7.2)",
        "noun": "division",
        "source": "source/nervous/organization.jpg", "crop": (120, 70, 520, 735),
        "labels": [
            ("Central nervous system (CNS)", (187, 102, 197, 13)),
            ("Peripheral nervous system (PNS)", (175, 201, 221, 14)),
            ("Sensory (afferent) division", (150, 352, 62, 32)),
            ("Motor (efferent) division", (358, 352, 64, 32)),
            ("Somatic nervous system", (266, 468, 78, 32)),
            ("Autonomic nervous system", (391, 468, 92, 32)),
            ("Parasympathetic division", (246, 691, 117, 15)),
            ("Sympathetic division", (403, 691, 89, 15)),
        ],
    },
    {
        "id": "neuron", "section": "tissue", "title": "Neuron anatomy (Fig 7.4)",
        "source": "source/nervous/neuron.png", "crop": (40, 80, 545, 600),
        "gray": [(253, 186, 41, 24), (452, 253, 56, 24)],
        "labels": [
            ("Dendrite", (110, 96, 46, 9)),
            ("Cell body", (208, 97, 28, 24)),
            ("Mitochondrion", (55, 124, 56, 23)),
            ("Nissl substance", (242, 166, 90, 9)),
            ("Axon", (345, 207, 28, 8)),
            ("Nucleus", (243, 250, 45, 9)),
            ("Neurofibrils", (63, 289, 66, 9)),
            ("Node of Ranvier", (443, 407, 43, 22)),
            ("Axon terminal", (119, 416, 46, 22)),
            ("Schwann cells (forming the myelin sheath)", (430, 448, 106, 36)),
        ],
    },
    {
        "id": "support-cells", "section": "tissue", "title": "Support cells: neuroglia (Fig 7.3)",
        "noun": "cell or part",
        "source": "source/nervous/support-cells.png", "crop": (60, 85, 740, 548),
        "labels": [
            ("Astrocyte", (118, 253, 80, 13)),
            ("Microglial cell", (437, 242, 116, 14)),
            ("Ependymal cells", (103, 400, 92, 29)),
            ("Oligodendrocyte", (598, 341, 115, 32)),
            ("Myelin sheath", (598, 306, 97, 14)),
            ("Satellite cells", (306, 474, 94, 11)),
            ("Schwann cells (forming the myelin sheath)", (78, 463, 111, 49)),
            ("Capillary", (327, 103, 62, 14)),
        ],
    },
    {
        "id": "neuron-functions", "section": "tissue", "title": "Sensory, motor and association neurons (Fig 7.6)",
        "source": "source/nervous/neuron-functions.jpg", "crop": (15, 115, 780, 535),
        "gray": [(465, 132, 161, 14), (180, 231, 105, 32)],
        "labels": [
            ("Ganglion", (381, 132, 64, 14)),
            ("Cell body", (457, 172, 36, 31)),
            ("Sensory neuron", (223, 198, 113, 14)),
            ("Dendrites", (44, 212, 67, 11)),
            ("Receptors", (61, 341, 72, 14)),
            ("Association neuron (interneuron)", (386, 297, 92, 50)),
            ("Motor neuron", (279, 476, 95, 11)),
            ("Spinal cord", (588, 154, 80, 14)),
            ("Afferent transmission", (203, 304, 154, 11)),
            ("Efferent transmission", (201, 398, 153, 11)),
        ],
    },
    {
        "id": "neuron-shapes", "section": "tissue", "title": "Multipolar, bipolar and unipolar neurons (Fig 7.8)",
        "noun": "neuron type",
        "source": "source/nervous/neuron-shapes.jpg", "crop": (120, 130, 510, 680),
        "gray": [(209, 610, 71, 32), (379, 610, 56, 32)],
        "labels": [
            ("Multipolar neuron", (166, 269, 143, 13)),
            ("Bipolar neuron", (166, 437, 119, 14)),
            ("Unipolar neuron", (167, 656, 129, 13)),
        ],
    },
    # ------------------------------------------------ Nerve impulses & reflexes
    {
        "id": "impulse-start", "section": "impulse", "title": "Starting a nerve impulse: on the test (Fig 7.9a–c)",
        "noun": "step",
        "source": "source/nervous/impulse-start.jpg", "crop": (120, 150, 530, 672),
        "labels": [
            ("Resting membrane", (207, 350, 156, 14)),
            ("Local depolarization", (207, 490, 313, 14)),
            ("Generation of the action potential", (207, 633, 301, 31)),
        ],
    },
    {
        "id": "impulse-spread", "section": "impulse", "title": "The action potential: on the test (Fig 7.9d–f)",
        "noun": "step",
        "source": "source/nervous/impulse-spread.jpg", "crop": (120, 210, 530, 622),
        "labels": [
            ("Propagation of the action potential", (207, 406, 288, 13)),
            ("Repolarization", (207, 545, 120, 13)),
            ("Sodium-potassium pump", (207, 578, 289, 32)),
        ],
    },
    {
        "id": "synapse", "section": "impulse", "title": "How neurons communicate at a synapse (Fig 7.10)",
        "source": "source/nervous/synapse.jpg", "crop": (50, 50, 600, 750),
        "labels": [
            ("Axon terminal", (346, 67, 52, 24)),
            ("Vesicles", (340, 122, 52, 11)),
            ("Synaptic cleft", (346, 164, 54, 26)),
            ("Synapse", (472, 249, 60, 12)),
            ("Neurotransmitter", (368, 436, 108, 31)),
            ("Synaptic cleft", (222, 447, 85, 12)),
            ("Ion channels", (214, 514, 78, 13)),
            ("Neurotransmitter", (211, 574, 106, 12)),
            ("Receptor", (242, 598, 56, 12)),
        ],
    },
    {
        "id": "reflex-arc", "section": "impulse", "title": "The reflex arc (Fig 7.11)",
        "source": "source/nervous/reflex-arc.jpg", "crop": (15, 240, 780, 405),
        "labels": [
            ("Receptor", (53, 317, 72, 14)),
            ("Sensory neuron", (425, 300, 123, 14)),
            ("Integration center", (678, 311, 87, 31)),
            ("Motor neuron", (412, 337, 106, 14)),
            ("Effector", (228, 364, 62, 14)),
            ("Association neuron (interneuron)", (684, 360, 80, 30)),
        ],
    },
    # ------------------------------------------------ The brain
    {
        "id": "brain-regions", "section": "brain", "title": "Four regions of the brain (Fig 7.12)",
        "noun": "region",
        "source": "source/nervous/brain-regions.jpg", "crop": (385, 190, 780, 420),
        "labels": [
            ("Cerebral hemisphere", (667, 256, 83, 32)),
            ("Diencephalon", (668, 310, 96, 14)),
            ("Cerebellum", (667, 341, 80, 11)),
            ("Brain stem", (667, 372, 76, 11)),
        ],
    },
    {
        "id": "brain-sagittal", "section": "brain", "title": "Parts of the brain: know for the test (Fig 7.15)",
        "source": "source/nervous/brain-sagittal.jpg", "crop": (15, 85, 780, 530),
        # Teacher's gray boxes on the "Know for the TEST" slide.
        "gray": [
            (28, 130, 125, 29), (28, 254, 87, 29), (28, 347, 101, 14), (165, 429, 150, 17),
            (594, 163, 163, 29), (594, 309, 95, 32), (594, 343, 65, 32), (594, 386, 129, 29),
            (594, 445, 107, 14),
        ],
        "labels": [
            ("Third ventricle", (28, 99, 102, 11)),
            ("Frontal lobe", (28, 182, 85, 51)),
            ("Hypothalamus", (29, 312, 101, 13)),
            ("Pituitary gland", (29, 383, 101, 14)),
            ("Temporal lobe", (28, 416, 120, 49)),
            ("Pons", (165, 459, 35, 10)),
            ("Medulla oblongata", (165, 478, 128, 14)),
            ("Spinal cord", (165, 501, 80, 14)),
            ("Parietal lobe", (594, 104, 145, 32)),
            ("Corpus callosum", (594, 142, 120, 14)),
            ("Occipital lobe", (594, 199, 145, 32)),
            ("Thalamus", (593, 236, 69, 11)),
            ("Pineal body", (594, 270, 82, 13)),
            ("Midbrain", (701, 331, 60, 13)),
            ("Fourth ventricle", (594, 424, 112, 11)),
            ("Cerebellum", (594, 467, 80, 11)),
        ],
    },
    {
        "id": "cerebrum", "section": "brain", "title": "Cerebrum: lobes and surface (Fig 7.13a)",
        "source": "source/nervous/cerebrum.jpg", "crop": (160, 85, 640, 565),
        "gray": [(505, 162, 115, 32), (520, 228, 99, 11)],
        "labels": [
            ("Precentral gyrus", (231, 99, 71, 32)),
            ("Central sulcus", (358, 97, 102, 11)),
            ("Postcentral gyrus", (457, 119, 125, 14)),
            ("Frontal lobe", (219, 141, 84, 11)),
            ("Parietal lobe", (485, 138, 87, 11)),
            ("Occipital lobe", (519, 248, 98, 13)),
            ("Temporal lobe", (519, 295, 101, 13)),
            ("Cerebellum", (519, 319, 80, 11)),
            ("Pons", (520, 338, 34, 10)),
            ("Medulla oblongata", (519, 362, 70, 32)),
            ("Spinal cord", (520, 401, 42, 29)),
            ("Cerebral cortex (gray matter)", (171, 370, 108, 32)),
            ("Gyrus", (380, 409, 42, 14)),
            ("Sulcus", (391, 445, 47, 11)),
            ("Fissure", (171, 500, 50, 11)),
            ("Cerebral white matter", (390, 474, 60, 47)),
        ],
    },
    {
        "id": "cerebrum-areas", "section": "brain", "title": "Specialized areas of the cerebrum (Fig 7.13c)",
        "noun": "area",
        "source": "source/nervous/cerebrum-areas.jpg", "crop": (15, 105, 780, 520),
        "labels": [
            ("Primary motor area", (29, 126, 135, 14)),
            ("Central sulcus", (418, 120, 102, 11)),
            ("Somatic sensory area", (590, 136, 118, 30)),
            ("Gustatory area (taste)", (638, 199, 104, 32)),
            ("Speech/language region", (620, 244, 122, 14)),
            ("General interpretation area", (649, 295, 94, 50)),
            ("Visual area", (667, 401, 78, 11)),
            ("Auditory area", (634, 493, 95, 13)),
            ("Olfactory area (smell)", (154, 445, 64, 29)),
            ("Language comprehension region", (28, 398, 110, 31)),
        ],
    },
    {
        "id": "motor-sensory", "section": "brain", "title": "Sensory and motor areas of the cortex (Fig 7.14)",
        "noun": "area",
        "source": "source/nervous/motor-sensory.jpg", "crop": (20, 80, 775, 565),
        "labels": [
            ("Primary motor area", (191, 94, 101, 13)),
            ("Somatic sensory area", (465, 94, 116, 13)),
            ("Precentral gyrus", (221, 498, 76, 32)),
            ("Postcentral gyrus", (417, 502, 147, 14)),
        ],
    },
    # ------------------------------------------------ Protection & spinal cord
    {
        "id": "meninges", "section": "cord", "title": "Protection of the brain: the meninges (Fig 7.16)",
        "noun": "layer",
        "source": "source/nervous/meninges.jpg", "crop": (25, 165, 765, 505),
        "labels": [
            ("Skin of scalp", (613, 198, 91, 14)),
            ("Bone of skull", (614, 245, 91, 11)),
            ("Dura mater", (707, 287, 39, 29)),
            ("Arachnoid mater", (613, 325, 118, 11)),
            ("Pia mater", (614, 350, 66, 10)),
            ("Subarachnoid space", (48, 399, 97, 34)),
        ],
    },
    {
        "id": "ventricles", "section": "cord", "title": "Ventricles and cerebrospinal fluid (Fig 7.17)",
        "source": "source/nervous/ventricles.jpg", "crop": (20, 150, 775, 500),
        "labels": [
            ("Lateral ventricle", (31, 222, 60, 29)),
            ("Third ventricle", (30, 271, 61, 29)),
            ("Cerebral aqueduct", (31, 315, 66, 32)),
            ("Fourth ventricle", (31, 359, 60, 29)),
            ("Central canal of the spinal cord", (31, 416, 97, 32)),
            ("Lateral ventricle", (692, 169, 69, 29)),
            ("Third ventricle", (692, 209, 61, 29)),
            ("Cerebral aqueduct", (692, 303, 66, 32)),
            ("Fourth ventricle", (693, 347, 60, 29)),
            ("Central canal of the spinal cord", (665, 397, 97, 31)),
        ],
    },
    {
        "id": "spinal-cord", "section": "cord", "title": "Spinal cord (Fig 7.18)",
        "source": "source/nervous/spinal-cord.jpg", "crop": (100, 55, 540, 752),
        "labels": [
            ("Cervical enlargement", (114, 177, 88, 32)),
            ("Lumbar enlargement", (115, 423, 88, 32)),
            ("Cauda equina", (115, 516, 47, 32)),
            ("Cervical nerves", (429, 156, 95, 32)),
            ("Thoracic nerves", (429, 337, 95, 32)),
            ("End of spinal cord", (429, 470, 78, 32)),
            ("Lumbar nerves", (429, 511, 95, 32)),
            ("Sacral nerves", (428, 605, 95, 32)),
        ],
    },
    {
        "id": "spinal-cord-section", "section": "cord", "title": "Spinal cord cross section (Fig 7.19)",
        "source": "source/nervous/spinal-cord-section.png", "crop": (15, 115, 780, 560),
        "labels": [
            ("Central canal", (339, 147, 92, 14)),
            ("White matter", (451, 133, 91, 14)),
            ("Dorsal (posterior) horn", (568, 133, 137, 33)),
            ("Lateral horn", (588, 179, 105, 33)),
            ("Ventral (anterior) horn", (628, 270, 136, 32)),
            ("Dorsal root ganglion", (231, 159, 79, 32)),
            ("Spinal nerve", (51, 268, 88, 13)),
            ("Dorsal root", (28, 294, 97, 32)),
            ("Ventral root", (51, 358, 105, 32)),
            ("Pia mater", (629, 356, 66, 11)),
            ("Arachnoid mater", (629, 415, 72, 11)),
            ("Dura mater", (629, 457, 78, 10)),
            ("Ventral median fissure", (120, 535, 153, 11)),
            ("Dorsal median sulcus", (520, 535, 148, 11)),
        ],
    },
    # ------------------------------------------------ Peripheral & autonomic
    {
        "id": "nerve", "section": "pns", "title": "Structure of a nerve: on the test (Fig 7.20)",
        "source": "source/nervous/nerve.jpg", "crop": (130, 130, 510, 670),
        "labels": [
            ("Axon", (395, 149, 37, 12)),
            ("Myelin sheath", (395, 179, 98, 14)),
            ("Endoneurium", (148, 221, 95, 13)),
            ("Perineurium", (150, 256, 85, 11)),
            ("Epineurium", (150, 337, 80, 14)),
            ("Fascicle", (422, 396, 58, 13)),
            ("Blood vessels", (423, 429, 53, 29)),
        ],
    },
    {
        "id": "spinal-nerves", "section": "pns", "title": "Spinal nerves: on the test (Fig 7.22a)",
        "noun": "group of nerves",
        "source": "source/nervous/spinal-nerves.png", "crop": (40, 50, 305, 560),
        "labels": [
            ("Cervical nerves", (56, 98, 56, 29)),
            ("Thoracic nerves", (54, 228, 62, 29)),
            ("Lumbar nerves", (56, 334, 53, 28)),
            ("Sacral nerves", (55, 374, 47, 29)),
        ],
    },
    {
        "id": "spinal-nerve-branches", "section": "pns", "title": "Branches of a spinal nerve (Fig 7.22b)",
        "source": "source/nervous/spinal-nerves.png", "crop": (310, 535, 600, 750),
        "labels": [
            ("Dorsal root", (330, 548, 78, 11)),
            ("Dorsal root ganglion", (330, 572, 78, 32)),
            ("Ventral root", (366, 650, 78, 11)),
            ("Spinal nerve", (358, 680, 88, 13)),
            ("Dorsal ramus", (539, 553, 45, 31)),
            ("Ventral ramus", (489, 641, 49, 29)),
        ],
    },
    {
        "id": "somatic-autonomic", "section": "pns", "title": "Somatic vs autonomic nervous systems (Fig 7.24)",
        "source": "source/nervous/somatic-autonomic.jpg", "crop": (20, 90, 775, 565),
        "labels": [
            ("Somatic nervous system", (34, 186, 200, 14)),
            ("Autonomic nervous system", (29, 333, 83, 50)),
            ("Sympathetic division", (128, 300, 101, 29)),
            ("Parasympathetic division", (127, 409, 99, 47)),
            ("Acetylcholine", (477, 157, 96, 14)),
            ("Acetylcholine", (286, 236, 96, 14)),
            ("Norepinephrine", (467, 236, 112, 14)),
            ("Acetylcholine", (278, 316, 97, 14)),
            ("Epinephrine and norepinephrine", (453, 315, 115, 30)),
            ("Acetylcholine", (381, 398, 96, 13)),
            ("Ganglion", (372, 294, 63, 14)),
            ("Ganglion", (492, 457, 63, 14)),
            ("Skeletal muscle", (670, 177, 55, 29)),
            ("Smooth muscle", (704, 238, 54, 29)),
            ("Glands", (708, 346, 49, 11)),
            ("Cardiac muscle", (708, 426, 53, 29)),
        ],
    },
    {
        "id": "autonomic", "section": "pns", "title": "Anatomy of the autonomic nervous system (Fig 7.25)",
        "source": "source/nervous/autonomic.jpg", "crop": (50, 45, 600, 745),
        "labels": [
            ("Parasympathetic division", (62, 63, 155, 15)),
            ("Sympathetic division", (469, 63, 115, 15)),
            ("Brain stem", (374, 113, 76, 14)),
            ("Cranial nerves", (400, 172, 49, 30)),
            ("Sympathetic ganglia", (345, 218, 87, 40)),
        ],
    },
]
