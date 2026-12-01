import unittest
from omega_fusion_core.intrinsic_skin import IntrinsicComputeEngine, SkinRegistry
from omega_fusion_core.structural_dynamic import structural_dynamic

class SharedKernelTests(unittest.TestCase):
    def test_independent_nested_inverse(self):
        p = structural_dynamic({"operation":"nested","index":"429981695"})
        self.assertEqual(p["index"],"429981695")
        self.assertEqual(p["coverage"]["independent"],"429981696")
        self.assertFalse(p["coverage"]["synchronousFull"])

    def test_intrinsic_engine_executes_pinned_kernel(self):
        engine = IntrinsicComputeEngine(SkinRegistry())
        p = engine.structural_dynamic({"operation":"execute","config":{"entity":37,"origin":20735},"commands":[{"entity":37,"pressure":{"command":"UNIT"}},{"entity":73,"pressure":{"command":"U73"}}]})
        self.assertEqual(p["states"][0]["traversal"]["position"],"0")
        self.assertEqual(p["materializedEntities"],2)
        self.assertFalse(p["canonicalMutation"])
        self.assertEqual(structural_dynamic({"operation":"verify","receipt":p}),p)
        p["states"][0]["memory"]["carry"] = 123
        with self.assertRaisesRegex(ValueError,"REPLAY"):
            structural_dynamic({"operation":"verify","receipt":p})

    def test_exact_partition(self):
        p = structural_dynamic({"operation":"inspect","address":"20735","depth":4,"factors":[3,2,2]})
        self.assertEqual(p["partition"]["digits"],[11,11,11,11])
        self.assertTrue(p["identity"]["verified"])

if __name__ == "__main__":
    unittest.main()
